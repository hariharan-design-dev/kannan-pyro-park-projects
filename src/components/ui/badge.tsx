import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  variant?: 'new' | 'review' | 'accepted' | 'completed' | 'cancelled' | 'stock' | 'outOfStock' | 'brand';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'brand',
  children,
  className = '',
}) => {
  const variants = {
    brand: 'bg-orange-100 text-brand-orange border-orange-200',
    new: 'bg-blue-100 text-blue-800 border-blue-200',
    review: 'bg-purple-100 text-purple-800 border-purple-200',
    accepted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    completed: 'bg-green-100 text-green-900 border-green-300',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    stock: 'bg-teal-100 text-teal-800 border-teal-200',
    outOfStock: 'bg-gray-100 text-gray-700 border-gray-300',
  };

  return (
    <span
      className={clsx(
        'font-poppins text-xs font-semibold px-2.5 py-1 rounded-brand-md border inline-flex items-center gap-1 uppercase tracking-wider',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
