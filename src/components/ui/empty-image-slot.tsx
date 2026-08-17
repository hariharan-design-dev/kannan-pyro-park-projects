import React from 'react';
import { Sparkles, Package } from 'lucide-react';
import { clsx } from 'clsx';

interface EmptyImageSlotProps {
  aspectRatio?: 'square' | '4/3' | '16/9' | 'auto';
  label?: string;
  className?: string;
  sublabel?: string;
}

export const EmptyImageSlot: React.FC<EmptyImageSlotProps> = ({
  aspectRatio = 'square',
  label = 'Product Image Slot',
  sublabel = 'Upload via Admin Panel',
  className = '',
}) => {
  const aspectClasses = {
    square: 'aspect-square',
    '4/3': 'aspect-[4/3]',
    '16/9': 'aspect-[16/9]',
    auto: 'h-48 w-full',
  };

  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-brand-xl bg-gradient-to-br from-gray-100 via-gray-50 to-orange-50/30 border border-gray-200/80 flex flex-col items-center justify-center p-4 text-center select-none transition-colors duration-200 group hover:border-brand-orange/40',
        aspectClasses[aspectRatio],
        className
      )}
    >
      {/* Subtle brand background motif */}
      <div className="absolute inset-0 bg-[radial-gradient(#FF6A00_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

      {/* Icon Badge */}
      <div className="relative z-10 w-12 h-12 rounded-2xl bg-white shadow-brand-soft border border-gray-100 flex items-center justify-center text-brand-orange mb-2 group-hover:scale-105 transition-transform duration-200">
        <Sparkles className="w-6 h-6 stroke-[1.75]" />
      </div>

      {/* Text Label */}
      <div className="relative z-10">
        <p className="font-poppins font-medium text-xs text-brand-navy/80 tracking-wide uppercase">
          {label}
        </p>
        {sublabel && (
          <p className="font-noto text-[11px] text-gray-400 mt-0.5">
            {sublabel}
          </p>
        )}
      </div>

      {/* Decorative spark corner */}
      <div className="absolute top-3 right-3 text-brand-gold/40">
        <Package className="w-4 h-4" />
      </div>
    </div>
  );
};
