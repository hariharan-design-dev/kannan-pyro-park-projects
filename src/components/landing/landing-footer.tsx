import React from 'react';
import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import { SocialBrandLinks } from '@/components/ui/social-icons';

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-kanna-navyDark text-white border-t border-white/10 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Column 1: Brand Info & Social Icons */}
          <div className="space-y-4 md:col-span-1">
            <span className="font-serif font-bold text-2xl text-white block">
              Kanna Pyro Park
            </span>
            <p className="font-noto text-xs text-gray-400 leading-relaxed font-light">
              Premium Quality Fireworks from the heart of Sivakasi. Direct factory price & guaranteed safety for all your festive celebrations.
            </p>
            <div className="pt-2">
              <SocialBrandLinks size="large" />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-xs uppercase tracking-wider text-kanna-gold">
              Quick Links
            </h4>
            <ul className="space-y-2 font-noto text-xs text-gray-300">
              <li><Link href="/" className="hover:text-kanna-gold transition-colors">Home</Link></li>
              <li><Link href="/#categories" className="hover:text-kanna-gold transition-colors">Categories</Link></li>
              <li><Link href="/products" className="hover:text-kanna-gold transition-colors">Our Products</Link></li>
              <li><Link href="/#contact" className="hover:text-kanna-gold transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Support */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-xs uppercase tracking-wider text-kanna-gold">
              Support
            </h4>
            <ul className="space-y-2 font-noto text-xs text-gray-300">
              <li><Link href="/#contact" className="hover:text-kanna-gold transition-colors">Customer Assistance</Link></li>
              <li><Link href="/requests" className="hover:text-kanna-gold transition-colors">Track Request List</Link></li>
              <li><Link href="/products" className="hover:text-kanna-gold transition-colors">Fireworks Catalogue</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-xs uppercase tracking-wider text-kanna-gold">
              Contact
            </h4>
            <ul className="space-y-2.5 font-noto text-xs text-gray-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-kanna-gold shrink-0 mt-0.5" />
                <span>Sivakasi, Virudhunagar District, Tamil Nadu, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-kanna-gold shrink-0" />
                <span>+91 8190078401</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-14 pt-6 border-t border-white/10 text-center sm:text-left text-xs text-gray-500 font-noto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Kanna Pyro Park. All rights reserved.</p>
          <p className="text-gray-400 font-poppins text-[11px]">Sivakasi, Tamil Nadu, India</p>
        </div>
      </div>
    </footer>
  );
};
