'use client';

import React from 'react';
import { Instagram, Facebook, Youtube } from 'lucide-react';

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/kannanpyropark',
  facebook: 'https://www.facebook.com/share/19KDDCpfcQ/?mibextid=wwXIfr',
  youtube: 'https://www.youtube.com/@KannaPyroPark', // Centralized configurable default dummy URL
};

interface SocialBrandLinksProps {
  size?: 'normal' | 'large';
  className?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
}

export const SocialBrandLinks: React.FC<SocialBrandLinksProps> = ({
  size = 'large',
  className = '',
  youtubeUrl,
  instagramUrl,
  facebookUrl,
}) => {
  const iconSizeClass = size === 'large' ? 'w-5 h-5' : 'w-4 h-4';
  const containerSizeClass = size === 'large' ? 'w-10 h-10' : 'w-9 h-9';

  const [dbSocial, setDbSocial] = React.useState({
    youtube: SOCIAL_LINKS.youtube,
    instagram: SOCIAL_LINKS.instagram,
    facebook: SOCIAL_LINKS.facebook,
  });

  React.useEffect(() => {
    async function loadSocialSettings() {
      try {
        const { getSiteSettings } = await import('@/services/settings-service');
        const settings = await getSiteSettings();
        setDbSocial({
          youtube: settings.youtubeUrl || SOCIAL_LINKS.youtube,
          instagram: settings.instagramUrl || SOCIAL_LINKS.instagram,
          facebook: settings.facebookUrl || SOCIAL_LINKS.facebook,
        });
      } catch (err) {
        // Fallback to defaults
      }
    }

    loadSocialSettings();
  }, []);

  const finalInstagram = instagramUrl || dbSocial.instagram;
  const finalFacebook = facebookUrl || dbSocial.facebook;
  const finalYoutube = youtubeUrl || dbSocial.youtube;

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      {/* Instagram Logo */}
      {finalInstagram && (
        <a
          href={finalInstagram}
          target="_blank"
          rel="noopener noreferrer"
          className={`${containerSizeClass} rounded-full bg-stone-100 border border-stone-200 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 text-gray-700 hover:text-white flex items-center justify-center transition-all shadow-2xs group`}
          title="Follow Kanna Pyro Park on Instagram"
        >
          <Instagram className={`${iconSizeClass} transition-transform group-hover:scale-110`} />
        </a>
      )}

      {/* Facebook Logo */}
      {finalFacebook && (
        <a
          href={finalFacebook}
          target="_blank"
          rel="noopener noreferrer"
          className={`${containerSizeClass} rounded-full bg-stone-100 border border-stone-200 hover:bg-[#1877F2] text-gray-700 hover:text-white flex items-center justify-center transition-all shadow-2xs group`}
          title="Follow Kanna Pyro Park on Facebook"
        >
          <Facebook className={`${iconSizeClass} transition-transform group-hover:scale-110`} />
        </a>
      )}

      {/* YouTube Logo */}
      {finalYoutube && (
        <a
          href={finalYoutube}
          target="_blank"
          rel="noopener noreferrer"
          className={`${containerSizeClass} rounded-full bg-stone-100 border border-stone-200 hover:bg-[#FF0000] text-gray-700 hover:text-white flex items-center justify-center transition-all shadow-2xs group`}
          title="Subscribe to Kanna Pyro Park on YouTube"
        >
          <Youtube className={`${iconSizeClass} transition-transform group-hover:scale-110`} />
        </a>
      )}
    </div>
  );
};
