import React from 'react';
import Link from 'next/link';
import { Flame, Phone, MessageSquare, MapPin, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-navy text-white mt-auto border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-brand-md bg-brand-orange text-white flex items-center justify-center">
                <Flame className="w-6 h-6 fill-current" />
              </div>
              <div>
                <span className="font-poppins font-extrabold text-xl tracking-tight text-white block leading-none">
                  KANNA
                </span>
                <span className="font-poppins font-medium text-[10px] tracking-widest text-brand-gold uppercase block mt-0.5">
                  PYRO PARKS
                </span>
              </div>
            </div>
            <p className="font-noto text-sm text-gray-300 leading-relaxed">
              Premium product discovery and request platform for Sivakasi fireworks. Rooted in Sivakasi quality and tradition.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-sm uppercase tracking-wider text-brand-gold">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-gray-300 font-noto">
              <li><Link href="/products" className="hover:text-brand-orange transition-colors">Products Catalogue</Link></li>
              <li><Link href="/#why-kanna" className="hover:text-brand-orange transition-colors">Why Choose Kanna</Link></li>
              <li><Link href="/requests" className="hover:text-brand-orange transition-colors">Track Request</Link></li>
              <li><Link href="/login" className="hover:text-brand-orange transition-colors">Customer Login</Link></li>
              <li><Link href="/admin/login" className="hover:text-brand-orange transition-colors text-xs text-gray-400">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Business Details */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-sm uppercase tracking-wider text-brand-gold">
              Location & Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300 font-noto">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <span>Sivakasi, Virudhunagar District, Tamil Nadu, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-orange shrink-0" />
                <span>Contact Business Team</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>WhatsApp Request Support</span>
              </li>
            </ul>
          </div>

          {/* Notice / Rules */}
          <div className="space-y-3">
            <h4 className="font-poppins font-semibold text-sm uppercase tracking-wider text-brand-gold">
              Request Information
            </h4>
            <div className="bg-navy-900/60 p-4 rounded-brand-md border border-navy-700/50 text-xs text-gray-300 space-y-2">
              <p className="font-medium text-white">Online Request Platform Only</p>
              <p>Minimum request value is configurable (Default ₹3,000). Actual purchase and fulfilment occur offline after business verification.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 font-noto">
          <p>© {new Date().getFullYear()} Kanna Fire Works (kannanpyropark.in). All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Sivakasi, Tamil Nadu</p>
        </div>
      </div>
    </footer>
  );
};
