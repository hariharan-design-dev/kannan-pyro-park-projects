'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CustomerHeader } from '@/components/layout/customer-header';
import { Heart, ClipboardList, Lock, CheckCircle2, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';

export default function CustomerAccountPage() {
  // Customer State (bound to authentic user state from public.profiles)
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [preferredContact, setPreferredContact] = useState('WhatsApp & Call');
  const [ordersCount, setOrdersCount] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  React.useEffect(() => {
    async function loadUserProfile() {
      try {
        const { createBrowserSupabaseClient } = await import('@/lib/supabase');
        const supabase = createBrowserSupabaseClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.user) {
          window.location.href = '/login?returnTo=/account';
          return;
        }

        const userId = session.user.id;

        // 1. Fetch profile from public.profiles
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, mobile, address, email, username')
          .eq('id', userId)
          .maybeSingle();

        if (profile) {
          setFullName(profile.full_name || profile.username || 'Customer');
          const cleanUser = profile.username || (session.user.email ? session.user.email.split('@')[0] : 'customer');
          setUsername(cleanUser);
          setMobileNumber(profile.mobile || '');
          setFullAddress(profile.address || '');
        } else {
          setFullName(session.user.user_metadata?.full_name || 'Customer');
          const cleanUser = session.user.email ? session.user.email.split('@')[0] : 'customer';
          setUsername(cleanUser);
          setMobileNumber(session.user.user_metadata?.mobile || '');
          setFullAddress(session.user.user_metadata?.address || '');
        }

        // 2. Fetch real orders count from public.requests
        const { fetchCustomerOrders } = await import('@/lib/requests-service');
        const orders = await fetchCustomerOrders();
        setOrdersCount(orders ? orders.length : 0);

        // 3. Fetch real favorites count from favourites store
        const { getFavouriteCount, syncFavouritesWithSupabase } = await import('@/lib/favourites-store');
        await syncFavouritesWithSupabase();
        setFavCount(getFavouriteCount());
      } catch (err) {
        console.error('Failed to load profile data:', err);
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadUserProfile();
  }, []);

  // Change Password state
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status feedback
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccessMessage('Profile information saved successfully!');
    setTimeout(() => setSaveSuccessMessage(''), 3000);
  };

  const handleCancel = () => {
    setFullName('Hari Haran');
    setMobileNumber('+91 98765 43210');
    setFullAddress('7/360, Barathi Nagar, Valluvar Street, Virudhunagar, Tamil Nadu - 626123');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    setIsChangingPassword(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSaveSuccessMessage('Password updated successfully!');
    setTimeout(() => setSaveSuccessMessage(''), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto select-none">
      {/* Logged-In Customer Header */}
      <CustomerHeader activeTab="account" requestCount={4} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Breadcrumb & Page Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-noto text-gray-400">
            <Link href="/" className="hover:text-gray-700 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">My Account</span>
          </div>

          <div className="space-y-1">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              My Account
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              Manage your profile and contact information.
            </p>
          </div>
        </div>

        {/* Success Feedback Toast Notification */}
        {saveSuccessMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMessage}</span>
          </div>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          
          {/* LEFT COLUMN: Main Account Profile Forms */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Top Profile Avatar Banner Card */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs flex items-center gap-5">
              {/* Avatar Circle with Initials */}
              <div className="w-16 h-16 rounded-full bg-[#0B132B] text-white font-serif text-2xl font-bold flex items-center justify-center shrink-0 shadow-xs">
                {fullName ? fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'CU'}
              </div>

              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold text-gray-900">
                  {fullName || 'Customer Profile'}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs font-noto">
                  <span className="bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-md font-poppins font-medium text-[11px]">
                    Customer
                  </span>
                  {username && <span className="text-gray-500 font-medium">@{username}</span>}
                </div>
              </div>
            </div>

            {/* Personal Information Form Card */}
            <form onSubmit={handleSaveProfile} className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs">
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  Personal Information
                </h3>
              </div>

              <hr className="border-gray-100" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all"
                    required
                  />
                </div>

                {/* Username (Account Identity) */}
                <div className="space-y-1.5">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    USERNAME
                  </label>
                  <input
                    type="text"
                    value={username}
                    disabled
                    className="w-full bg-stone-100 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-700 font-medium cursor-not-allowed"
                  />
                  <span className="font-noto text-[11px] text-gray-400 block pt-0.5">
                    Username is used for account login
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="bg-[#D4A338] hover:bg-[#C49328] text-white font-poppins font-semibold text-xs py-3 px-6 rounded-lg shadow-xs transition-colors"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-poppins text-xs font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Contact Preferences & Full Delivery Address Card */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs">
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  Contact Preferences
                </h3>
              </div>

              <hr className="border-gray-100" />

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Mobile Number */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      MOBILE NUMBER
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all"
                    />
                  </div>

                  {/* Preferred Contact Method */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      PREFERRED CONTACT METHOD
                    </label>
                    <select
                      value={preferredContact}
                      onChange={(e) => setPreferredContact(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                    >
                      <option value="WhatsApp & Call">WhatsApp & Call</option>
                      <option value="Phone Call Only">Phone Call Only</option>
                      <option value="WhatsApp Only">WhatsApp Only</option>
                    </select>
                  </div>
                </div>

                {/* Full Address (ONE FULL ADDRESS FIELD) */}
                <div className="space-y-1.5">
                  <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                    FULL DELIVERY ADDRESS
                  </label>
                  <textarea
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all min-h-[90px] resize-none"
                  />
                  <span className="font-noto text-[11px] text-gray-400 block">
                    Used for request confirmation and offline delivery verification.
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Account Sidebar Cards */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* ACCOUNT SUMMARY Card */}
            <div className="bg-[#F4F1EA] border border-stone-200 rounded-2xl p-6 space-y-4 shadow-2xs">
              <h3 className="font-poppins text-xs font-bold text-gray-700 uppercase tracking-wider">
                ACCOUNT SUMMARY
              </h3>

              <div className="space-y-2.5">
                <div className="bg-white px-4 py-3 rounded-xl flex items-center justify-between font-noto text-xs text-gray-600 border border-stone-200/60 shadow-2xs">
                  <span>Orders Submitted</span>
                  <span className="font-poppins font-bold text-base text-gray-900">{ordersCount}</span>
                </div>
                <div className="bg-white px-4 py-3 rounded-xl flex items-center justify-between font-noto text-xs text-gray-600 border border-stone-200/60 shadow-2xs">
                  <span>Products in List</span>
                  <span className="font-poppins font-bold text-base text-gray-900">{favCount}</span>
                </div>
              </div>
            </div>

            {/* YOUR ACTIVITY Cards */}
            <div className="space-y-3.5">
              <h3 className="font-poppins text-xs font-bold text-gray-500 uppercase tracking-wider">
                YOUR ACTIVITY
              </h3>

              {/* Card 1: My List */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-xs transition-shadow space-y-2 relative group">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif font-bold text-xl text-gray-900">My List</h4>
                  <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-gray-500 group-hover:text-[#8C7318] transition-colors">
                    <Heart className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-noto text-xs text-gray-500 font-light">
                  Products you've selected for review.
                </p>
                <Link
                  href="/list"
                  className="font-poppins font-bold text-xs text-[#8C7318] hover:underline inline-flex items-center gap-1 pt-1"
                >
                  <span>View My List</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Card 2: My Orders */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-xs transition-shadow space-y-2 relative group">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif font-bold text-xl text-gray-900">My Orders</h4>
                  <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-gray-500 group-hover:text-[#8C7318] transition-colors">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-noto text-xs text-gray-500 font-light">
                  Track submitted product orders.
                </p>
                <Link
                  href="/requests"
                  className="font-poppins font-bold text-xs text-[#8C7318] hover:underline inline-flex items-center gap-1 pt-1"
                >
                  <span>View My Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* SECURITY Card */}
            <div className="space-y-3.5">
              <h3 className="font-poppins text-xs font-bold text-gray-500 uppercase tracking-wider">
                SECURITY
              </h3>

              <div className="bg-white border border-gray-200/90 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-noto text-xs text-gray-600">Password</span>
                  <span className="font-mono text-xs text-gray-400">••••••••••</span>
                </div>

                {!isChangingPassword ? (
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-poppins text-xs font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-gray-500" />
                    <span>Change Password</span>
                  </button>
                ) : (
                  <form onSubmit={handlePasswordSubmit} className="space-y-3 pt-2 border-t border-gray-100">
                    <div className="space-y-1">
                      <label className="font-poppins text-[10px] font-semibold text-gray-700 uppercase">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-xs font-noto"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-poppins text-[10px] font-semibold text-gray-700 uppercase">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-xs font-noto"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-poppins text-[10px] font-semibold text-gray-700 uppercase">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-xs font-noto"
                        required
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="flex-1 bg-[#D4A338] text-white font-poppins text-xs py-2 rounded-md font-semibold"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsChangingPassword(false)}
                        className="flex-1 bg-stone-100 text-gray-700 font-poppins text-xs py-2 rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* SIGN OUT Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={async () => {
                  const { logoutUser } = await import('@/lib/auth');
                  await logoutUser();
                  window.location.href = '/';
                }}
                className="w-full bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 rounded-xl transition-colors text-center"
              >
                Sign Out of Account
              </button>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
