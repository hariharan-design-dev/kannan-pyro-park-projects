'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { User, ShoppingBag, Menu, X, Heart } from 'lucide-react';
import { getFavouriteCount, FAVOURITES_EVENT_NAME } from '@/lib/favourites-store';

interface LandingHeaderProps {
  cartCount?: number;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({ cartCount = 0 }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    setFavCount(getFavouriteCount());
    const handleUpdate = () => {
      setFavCount(getFavouriteCount());
    };
    window.addEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return (
    <header className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/85 via-black/40 to-transparent text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white group-hover:text-kanna-gold transition-colors">
            Kanna Pyro Park
          </span>
        </Link>

        {/* Center Nav Links - STRICTLY: Home, Categories, Products, Contact Us */}
        <nav className="hidden md:flex items-center gap-8 font-poppins text-sm font-medium text-gray-200">
          <Link href="/" className="text-kanna-gold font-semibold transition-colors">
            Home
          </Link>
          <Link href="/#categories" className="hover:text-kanna-gold transition-colors">
            Categories
          </Link>
          <Link href="/products" className="hover:text-kanna-gold transition-colors">
            Products
          </Link>
          <Link href="/#contact" className="hover:text-kanna-gold transition-colors">
            Contact Us
          </Link>
        </nav>

        {/* Right Actions - User Account, Favourites Heart & Request List */}
        <div className="flex items-center gap-4 text-white">
          
          {/* Favourites / My List Heart Action Icon */}
          <Link href="/list" className="relative hover:text-kanna-gold transition-colors p-1.5" title="My List / Favourites">
            <Heart className={`w-5 h-5 transition-colors ${favCount > 0 ? 'fill-red-500 text-red-500' : 'text-gray-200 hover:text-red-400'}`} />
            {favCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-poppins text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                {favCount}
              </span>
            )}
          </Link>

          <Link href="/account" className="hover:text-kanna-gold transition-colors p-1.5" title="Account">
            <User className="w-5 h-5" />
          </Link>

          <Link href="/requests" className="relative hover:text-kanna-gold transition-colors p-1.5" title="Request List">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-kanna-gold text-black font-poppins text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Trigger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 hover:text-kanna-gold transition-colors"
            title="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md border-b border-white/10 px-6 py-6 space-y-4 animate-fadeIn">
          <nav className="flex flex-col space-y-4 font-poppins text-sm font-medium text-gray-200">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-kanna-gold font-semibold transition-colors py-1"
            >
              Home
            </Link>
            <Link
              href="/#categories"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-kanna-gold transition-colors py-1"
            >
              Categories
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-kanna-gold transition-colors py-1"
            >
              Products
            </Link>
            <Link
              href="/#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="hover:text-kanna-gold transition-colors py-1"
            >
              Contact Us
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
