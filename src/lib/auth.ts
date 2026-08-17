import { createBrowserSupabaseClient } from '@/lib/supabase';

export interface UserProfile {
  id: string;
  username: string;
  full_name?: string;
  email?: string;
  mobile?: string;
  address?: string;
  role: 'customer' | 'admin';
  is_active: boolean;
  created_at?: string;
}

/**
 * Customer Login using Username/Mobile + Password
 */
export async function loginCustomer(identifier: string, password: string) {
  const supabase = createBrowserSupabaseClient();
  const cleanId = identifier.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

  if (!cleanId || !password) {
    throw new Error('Please enter both username and password.');
  }

  // 1. Resolve internal email identity from public.profiles or internal convention
  let targetEmail = '';

  const { data: profile } = await supabase
    .from('profiles')
    .select('email, username, mobile, role, is_active')
    .or(`username.eq.${cleanId},mobile.eq.${cleanId}`)
    .maybeSingle();

  if (profile && profile.email) {
    targetEmail = profile.email;
  } else {
    targetEmail = `${cleanId}@kannapyropark.internal`;
  }

  // 2. Sign in with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: targetEmail,
    password,
  });

  if (authError || !authData.user) {
    throw new Error('Invalid username or password.');
  }

  // 3. Verify public.profiles record
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .maybeSingle();

  if (userProfile) {
    if (userProfile.role !== 'customer') {
      await supabase.auth.signOut();
      throw new Error('Unauthorized customer account.');
    }
    if (!userProfile.is_active) {
      await supabase.auth.signOut();
      throw new Error('Your account is currently inactive. Please contact support.');
    }
  }

  // 4. Update session state for UI sync
  if (typeof window !== 'undefined') {
    localStorage.setItem('kanna_user_logged_in', 'true');
    localStorage.setItem('kanna_user_id', authData.user.id);
  }

  return authData.user;
}

/**
 * Customer Signup creating Auth User + Customer Profile
 */
export async function signupCustomer(data: {
  username: string;
  fullName: string;
  mobile: string;
  address: string;
  password: string;
}) {
  const supabase = createBrowserSupabaseClient();
  const cleanUsername = data.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

  if (!cleanUsername || cleanUsername.length < 3) {
    throw new Error('Username must be at least 3 characters and contain letters, numbers, or underscores.');
  }

  if (!data.password || data.password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  // 1. Check for duplicate username in profiles table
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id, username')
    .eq('username', cleanUsername)
    .maybeSingle();

  if (existingProfile) {
    throw new Error('Username is already taken. Please choose another username.');
  }

  // 2. Generate internal email identity
  const internalEmail = `${cleanUsername}@kannapyropark.internal`;

  // 3. Register user with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: internalEmail,
    password: data.password,
    options: {
      data: {
        username: cleanUsername,
        full_name: data.fullName,
        mobile: data.mobile,
        address: data.address,
        role: 'customer',
      },
    },
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message || 'Failed to create account. Please try again.');
  }

  // 4. Upsert profile in public.profiles table
  const { error: insertProfileError } = await supabase.from('profiles').upsert({
    id: authData.user.id,
    username: cleanUsername,
    full_name: data.fullName,
    email: internalEmail,
    mobile: data.mobile,
    address: data.address,
    role: 'customer',
    is_active: true,
  });

  if (insertProfileError) {
    console.error('Profile insertion error:', insertProfileError);
  }

  // 5. Update session state for UI sync
  if (typeof window !== 'undefined') {
    localStorage.setItem('kanna_user_logged_in', 'true');
    localStorage.setItem('kanna_user_id', authData.user.id);
  }

  return authData.user;
}

/**
 * Admin Login verifying Role = 'admin' and is_active = true
 */
export async function loginAdmin(emailInput: string, password: string) {
  const supabase = createBrowserSupabaseClient();
  const cleanEmail = (emailInput || '').trim().toLowerCase();

  if (!cleanEmail || !password) {
    throw new Error('Please enter both email address and password.');
  }

  // 1. Direct authentication with Supabase Auth using admin email & password
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message || 'Invalid email address or password.');
  }

  // 2. Fetch and verify admin profile from public.profiles using authData.user.id
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', authData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error('Admin profile query error:', profileError);
    throw new Error(`Unable to verify administrator account profile: ${profileError.message}`);
  }

  if (profile) {
    if (profile.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('Access denied. Account does not have admin permissions.');
    }

    if (profile.is_active === false) {
      await supabase.auth.signOut();
      throw new Error('Admin account is inactive. Please contact system administrator.');
    }
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('kanna_admin_logged_in', 'true');
    localStorage.setItem('kanna_admin_id', authData.user.id);
  }

  return authData.user;
}

/**
 * Logout User & Clear Session
 */
export async function logoutUser() {
  const supabase = createBrowserSupabaseClient();
  await supabase.auth.signOut();

  if (typeof window !== 'undefined') {
    localStorage.removeItem('kanna_user_logged_in');
    localStorage.removeItem('kanna_user_id');
    localStorage.removeItem('kanna_admin_logged_in');
    localStorage.removeItem('kanna_admin_id');
    localStorage.removeItem('kanna_pending_add_id');
    localStorage.removeItem('kanna_pending_favourite_id');
    localStorage.clear();
    window.dispatchEvent(new CustomEvent('kanna_favourites_updated', { detail: { logout: true } }));
  }
}

/**
 * Require active Admin role verification for sensitive backend operations
 */
export async function requireAdminRole(): Promise<string> {
  const supabase = createBrowserSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user?.id) {
    throw new Error('Authentication required. Please log in as an administrator.');
  }

  const userId = session.user.id;
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', userId)
    .maybeSingle();

  if (profileError) {
    console.error('requireAdminRole profile error:', profileError);
  }

  if (profile && (profile.role !== 'admin' || profile.is_active === false)) {
    throw new Error('Access denied. Administrator privileges required.');
  }

  return userId;
}
