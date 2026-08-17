import React from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}) => {
  const baseStyles =
    'font-poppins font-semibold transition-all duration-200 inline-flex items-center justify-center gap-2 rounded-brand-lg select-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';

  const variants = {
    primary:
      'bg-brand-orange text-white hover:bg-orange-600 shadow-brand-orange hover:shadow-orange-500/40',
    secondary:
      'bg-brand-navy text-white hover:bg-navy-900 shadow-brand-soft hover:shadow-navy-900/20',
    outline:
      'border-2 border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white bg-transparent',
    ghost:
      'text-brand-navy hover:bg-gray-100 bg-transparent',
    danger:
      'bg-red-600 text-white hover:bg-red-700 shadow-md',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      className={clsx(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
