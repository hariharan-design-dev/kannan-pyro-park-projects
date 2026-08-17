import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="why-us" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        
        {/* Left Column: Text */}
        <div className="lg:col-span-6 space-y-6">
          <span className="font-poppins text-xs font-bold text-kanna-gold uppercase tracking-widest block">
            ABOUT KANNA PYRO PARK
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark leading-[1.18]">
            Where Tradition Meets <br />
            Celebration
          </h2>

          <div className="space-y-4 font-noto text-sm sm:text-base text-gray-600 leading-relaxed font-light">
            <p>
              For decades, Kanna Pyro Park has been at the forefront of bringing joy, color, and light to families across India. Direct from the fireworks capital of Sivakasi, we pride ourselves on offering an extensive range of high-quality, safe, and vibrant crackers.
            </p>
            <p>
              From traditional flower pots and ground chakkars to spectacular aerial repeaters, every product is crafted with care and strict safety standards to ensure your celebrations are both memorable and secure.
            </p>
          </div>

          <div className="pt-2">
            <Link 
              href="/#contact" 
              className="inline-flex items-center gap-2 font-poppins font-semibold text-sm text-kanna-gold hover:text-kanna-goldHover transition-colors"
            >
              <span>Read Our Full Story</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Column: Emblem Logo Card */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md bg-stone-50 border border-stone-200 rounded-xl p-8 sm:p-12 flex items-center justify-center shadow-sm">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80">
              <Image
                src="/assets/kanna-logo-emblem.png"
                alt="Kannan Pyro Park Sivakasi Emblem Seal"
                fill
                className="object-contain"
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
