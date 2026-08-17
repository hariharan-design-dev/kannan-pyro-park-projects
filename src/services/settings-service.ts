export interface SiteSettingsData {
  id: string;
  minimumRequestAmount: number;
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  address: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  id: 'default',
  minimumRequestAmount: 3000,
  contactPhone: '+91 8190078401',
  contactWhatsapp: '+91 8190078401',
  contactEmail: 'kannanpyropark@gmail.com',
  address: 'Sivakasi, Virudhunagar District, Tamil Nadu, India',
  youtubeUrl: 'https://www.youtube.com/@KannaPyroPark',
  instagramUrl: 'https://www.instagram.com/kannanpyropark',
  facebookUrl: 'https://www.facebook.com/share/19KDDCpfcQ/?mibextid=wwXIfr',
};

export function isValidUrl(url: string): boolean {
  if (!url || !url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (e) {
    return false;
  }
}

let inMemorySettings: SiteSettingsData = { ...DEFAULT_SITE_SETTINGS };

/**
 * Disconnected from Supabase public.site_settings
 */
export async function getSiteSettings(): Promise<SiteSettingsData> {
  const minValEnv = Number(process.env.DEFAULT_MINIMUM_REQUEST_VALUE || 3000);
  return {
    ...inMemorySettings,
    minimumRequestAmount: inMemorySettings.minimumRequestAmount || minValEnv,
  };
}

/**
 * Disconnected from Supabase public.site_settings
 */
export async function updateSiteSettings(updates: Partial<SiteSettingsData>): Promise<SiteSettingsData> {
  if (updates.youtubeUrl && !isValidUrl(updates.youtubeUrl)) {
    throw new Error('Invalid YouTube URL format. URL must start with http:// or https://');
  }
  if (updates.instagramUrl && !isValidUrl(updates.instagramUrl)) {
    throw new Error('Invalid Instagram URL format. URL must start with http:// or https://');
  }
  if (updates.facebookUrl && !isValidUrl(updates.facebookUrl)) {
    throw new Error('Invalid Facebook URL format. URL must start with http:// or https://');
  }

  if (updates.minimumRequestAmount !== undefined) {
    if (isNaN(updates.minimumRequestAmount) || updates.minimumRequestAmount < 0) {
      throw new Error('Minimum order amount must be a non-negative number.');
    }
  }

  inMemorySettings = {
    ...inMemorySettings,
    ...updates,
  };

  return inMemorySettings;
}
