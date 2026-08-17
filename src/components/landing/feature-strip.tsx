import React from 'react';
import { Award, Truck, ShieldCheck, Clock } from 'lucide-react';

export const FeatureStrip: React.FC = () => {
  const features = [
    {
      icon: Award,
      title: 'Premium Quality',
      subtitle: 'Direct from Sivakasi',
    },
    {
      icon: Truck,
      title: 'Wholesale Rates',
      subtitle: 'Best market pricing',
    },
    {
      icon: ShieldCheck,
      title: 'Guaranteed Safety',
      subtitle: 'Certified fireworks',
    },
    {
      icon: Clock,
      title: 'Timely Delivery',
      subtitle: 'Swift order dispatch',
    },
  ];

  return (
    <section className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16">
      <div className="bg-kanna-strip text-white rounded-xl shadow-2xl p-6 sm:p-8 border border-white/10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {features.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div 
                key={idx} 
                className={`flex items-center gap-4 ${idx !== 0 ? 'pt-4 sm:pt-0 sm:pl-6' : ''}`}
              >
                <div className="w-12 h-12 rounded-lg bg-kanna-gold/10 text-kanna-gold flex items-center justify-center shrink-0">
                  <IconComp className="w-6 h-6 stroke-[1.75]" />
                </div>
                <div>
                  <h4 className="font-poppins font-semibold text-sm sm:text-base text-white">
                    {item.title}
                  </h4>
                  <p className="font-noto text-xs text-gray-400 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
