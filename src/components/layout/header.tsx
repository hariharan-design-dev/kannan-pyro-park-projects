import React from 'react';
import Link from 'next/link';
import { Flame, ShoppingBag, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  cartItemCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  cartItemCount = 0,
  isLoggedIn = false,
  userName = 'Customer',
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-brand-border/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-brand-md bg-brand-orange text-white flex items-center justify-center shadow-brand-orange group-hover:scale-105 transition-transform duration-200">
            <Flame className="w-6 h-6 fill-current" />
          </div>
          <div>
            <span className="font-poppins font-extrabold text-xl tracking-tight text-brand-navy block leading-none">
              KANNA
            </span>
            <span className="font-poppins font-medium text-[10px] tracking-widest text-brand-orange uppercase block mt-0.5">
              PYRO PARKS
            </span>
          </div>
        </Link>

        {/* Navigation Links - STRICTLY: Home, Categories, Products, Contact */}
        <nav className="hidden md:flex items-center gap-8 font-poppins text-sm font-medium text-brand-navy/90">
          <Link href="/" className="hover:text-brand-orange transition-colors">
            Home
          </Link>
          <Link href="/#categories" className="hover:text-brand-orange transition-colors">
            Categories
          </Link>
          <Link href="/products" className="hover:text-brand-orange transition-colors">
            Products
          </Link>
          <Link href="/#contact" className="hover:text-brand-orange transition-colors">
            Contact Us
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Request List / Cart Button */}
          <Link href="/requests" className="relative">
            <Button variant="outline" size="sm" className="border-gray-200 hover:border-brand-orange text-brand-navy">
              <ShoppingBag className="w-4 h-4 text-brand-orange" />
              <span className="hidden sm:inline">Request List</span>
              {cartItemCount > 0 && (
                <span className="ml-1 bg-brand-orange text-white font-poppins text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Button>
          </Link>

          {/* Auth Button */}
          {isLoggedIn ? (
            <Link href="/account">
              <Button variant="secondary" size="sm">
                <User className="w-4 h-4" />
                <span>{userName}</span>
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button variant="primary" size="sm">
                <span>Login</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
