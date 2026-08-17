import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = true,
  ...props
}) => {
  return (
    <div
      className={clsx(
        'bg-white rounded-brand-xl border border-brand-border/70 p-5 shadow-brand-card transition-all duration-300',
        hoverEffect && 'hover:shadow-lg hover:-translate-y-0.5 hover:border-brand-orange/30',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
