'use client';

import React from 'react';
import Image from 'next/image';
import { Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import { SocialBrandLinks } from '@/components/ui/social-icons';

export const ContactLocationSection: React.FC = () => {
  const [contact, setContact] = React.useState({
    phonePrimary: '+91 8190078401',
    phoneSecondary: '+91 9787771865',
    email: 'kannanpyropark@gmail.com',
    address: 'Sivakasi, Virudhunagar District, Tamil Nadu, India',
  });

  React.useEffect(() => {
    async function loadContact() {
      try {
        const { getSiteSettings } = await import('@/services/settings-service');
        const settings = await getSiteSettings();
        if (settings) {
          setContact({
            phonePrimary: settings.contactPhone || '+91 8190078401',
            phoneSecondary: settings.contactWhatsapp || '+91 9787771865',
            email: settings.contactEmail || 'kannanpyropark@gmail.com',
            address: settings.address || 'Sivakasi, Virudhunagar District, Tamil Nadu, India',
          });
        }
      } catch (err) {}
    }
    loadContact();
  }, []);

  return (
    <section id="contact" className="py-20 bg-white border-t border-gray-100 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
        <span className="font-poppins text-xs font-bold text-kanna-gold uppercase tracking-widest block">
          CONTACT & LOCATION
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark leading-tight">
          Visit Kanna Pyro Park
        </h2>
        <p className="font-noto text-sm text-gray-500 font-light">
          Feel free to reach out to our team for product information, availability and assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Let's Connect Card */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-8 shadow-sm flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            <h3 className="font-serif font-bold text-2xl text-brand-dark">
              Let's Connect
            </h3>

            {/* Phone */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-brand-dark shrink-0">
                <Phone className="w-5 h-5 text-[#8C7318]" />
              </div>
              <div className="space-y-1">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  CALL US
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <a href={`tel:${contact.phonePrimary.replace(/[^0-9+]/g, '')}`} className="font-poppins font-bold text-sm text-brand-dark hover:text-[#8C7318] transition-colors">
                    {contact.phonePrimary}
                  </a>
                  {contact.phoneSecondary && (
                    <>
                      <span className="text-gray-300 hidden sm:inline">•</span>
                      <a href={`tel:${contact.phoneSecondary.replace(/[^0-9+]/g, '')}`} className="font-poppins font-bold text-sm text-brand-dark hover:text-[#8C7318] transition-colors">
                        {contact.phoneSecondary}
                      </a>
                    </>
                  )}
                </div>
                <span className="font-noto text-xs text-gray-500 block">
                  Mon - Sat: 9am - 8pm
                </span>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-brand-dark shrink-0">
                <Mail className="w-5 h-5 text-[#8C7318]" />
              </div>
              <div className="space-y-0.5">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  EMAIL
                </span>
                <a href={`mailto:${contact.email}`} className="font-noto text-sm font-semibold text-brand-dark hover:text-[#8C7318] transition-colors block">
                  {contact.email}
                </a>
              </div>
            </div>
          </div>

          {/* Social Links with Real Recognizable Brand Logos & Proper Sizing */}
          <div className="pt-6 border-t border-gray-100 space-y-3">
            <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              FOLLOW US
            </span>
            <SocialBrandLinks size="large" />
          </div>
        </div>

        {/* Right Column: Map Graphic */}
        <div className="lg:col-span-7 bg-stone-100 border border-gray-200 rounded-2xl overflow-hidden relative min-h-[380px] shadow-sm flex flex-col justify-end">
          {/* Map Image */}
          <Image
            src="/assets/sivakasi-map.jpg"
            alt="Sivakasi Kanna Pyro Park Location Map"
            fill
            className="object-cover"
          />

          {/* Floating Location Card at Bottom Left */}
          <div className="relative z-10 m-6 p-6 bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl max-w-xs shadow-lg space-y-3">
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-brand-dark">
                Kanna Pyro Park
              </h4>
              <p className="font-noto text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-kanna-gold shrink-0" />
                <span>Sivakasi, Tamil Nadu</span>
              </p>
            </div>

            <a 
              href="https://share.google/EQi30wiQxqJt7ZCkj" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-kanna-gold hover:bg-kanna-goldHover text-black font-poppins font-semibold text-xs px-4 py-2 rounded-md transition-colors"
            >
              <span>Get Directions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
