import React from 'react';
import Link from 'next/link';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative w-full h-[650px] sm:h-[720px] lg:h-[800px] overflow-hidden bg-kanna-navy text-white flex items-center">
      {/* Background Image: Approved Krishna Hero Asset */}
      <div 
        className="absolute inset-0 bg-cover bg-left sm:bg-center bg-no-repeat z-0 scale-105"
        style={{ backgroundImage: "url('/assets/hero-krishna.jpg')" }}
      />

      {/* Subtle overlay gradients for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/80 z-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-kanna-navy via-transparent to-black/30 z-10" />

      {/* Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-20 pt-20">
        <div className="ml-auto max-w-xl text-left space-y-6">
          
          <span className="inline-block font-poppins text-xs sm:text-sm font-semibold tracking-widest text-kanna-gold uppercase">
            CELEBRATE WITH US
          </span>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
            Celebrate with <br />
            <span className="text-white">DIVINE LIGHT</span>
          </h1>

          <p className="font-noto text-sm sm:text-base text-gray-200 leading-relaxed font-light max-w-lg">
            Premium Quality Fireworks from the heart of Sivakasi. Direct factory price & guaranteed safety for all celebrations.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-4 font-poppins text-sm font-semibold">
            <Link 
              href="/products" 
              className="bg-kanna-gold hover:bg-kanna-goldHover text-black px-7 py-3.5 rounded-none transition-colors shadow-lg"
            >
              Explore Products
            </Link>

            <Link 
              href="/login" 
              className="border border-white/80 hover:bg-white hover:text-black text-white px-7 py-3.5 rounded-none transition-colors"
            >
              Login
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
};
