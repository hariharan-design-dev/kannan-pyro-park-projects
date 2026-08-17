import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const FinalCTASection: React.FC = () => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="bg-kanna-navy text-white rounded-3xl overflow-hidden shadow-2xl border border-white/10 grid grid-cols-1 lg:grid-cols-12 items-center">
        
        {/* Left Column: Text */}
        <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 space-y-6">
          <span className="font-poppins text-xs font-bold text-kanna-gold uppercase tracking-widest block">
            START YOUR CELEBRATION TODAY
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.15]">
            Ready to Light <br />
            Up Your <br />
            Celebrations?
          </h2>

          <p className="font-noto text-sm sm:text-base text-gray-300 font-light max-w-md leading-relaxed">
            Explore Kanna Pyro Park's wide range of products and request your custom fireworks order today.
          </p>

          <div className="pt-2">
            <Link 
              href="/products" 
              className="inline-flex items-center gap-2 bg-kanna-gold hover:bg-kanna-goldHover text-black font-poppins font-semibold text-sm px-7 py-3.5 rounded-none transition-colors shadow-lg"
            >
              <span>Request Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Column: Approved Baby Krishna Image */}
        <div className="lg:col-span-6 relative w-full h-80 sm:h-96 lg:h-[480px]">
          <Image
            src="/assets/baby-krishna.jpg"
            alt="Baby Krishna in basket with diyas and moonlight"
            fill
            className="object-cover object-center"
          />
          {/* Soft inner shadow edge */}
          <div className="absolute inset-0 bg-gradient-to-r from-kanna-navy via-transparent to-transparent hidden lg:block" />
        </div>

      </div>
    </section>
  );
};
