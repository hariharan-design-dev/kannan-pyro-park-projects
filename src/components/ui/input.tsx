import React from 'react';
import { clsx } from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="font-poppins text-xs font-semibold text-brand-navy/90 tracking-wide uppercase">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={clsx(
            'w-full bg-white border border-gray-300 rounded-brand-md px-4 py-2.5 font-noto text-sm text-brand-dark transition-all duration-200 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 disabled:bg-gray-100 disabled:cursor-not-allowed',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="font-noto text-xs text-red-500">{error}</p>
        ) : helperText ? (
          <p className="font-noto text-xs text-gray-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
