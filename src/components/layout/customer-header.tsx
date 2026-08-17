import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ClipboardList, User, Heart } from 'lucide-react';
import { getFavouriteCount, FAVOURITES_EVENT_NAME } from '@/lib/favourites-store';

interface CustomerHeaderProps {
  activeTab?: 'products' | 'requests' | 'list' | 'account';
  requestCount?: number;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  activeTab = 'list',
  requestCount = 0,
}) => {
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
    <header className="bg-white border-b border-gray-200/80 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo (lowercase serif per approved reference) */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-serif text-2xl font-bold tracking-tight text-gray-900">
            kanna pyro park
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 font-poppins text-xs font-semibold tracking-wider text-gray-700">
          <Link
            href="/products"
            className={`py-6 transition-colors border-b-2 ${
              activeTab === 'products'
                ? 'text-[#8C7318] border-[#8C7318]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            PRODUCTS
          </Link>
          <Link
            href="/requests"
            className={`py-6 transition-colors border-b-2 ${
              activeTab === 'requests'
                ? 'text-[#8C7318] border-[#8C7318]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            MY ORDERS
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-5 text-gray-700">
          
          {/* Favourites / My List Heart Action Icon */}
          <Link
            href="/list"
            className={`relative hover:text-black transition-colors p-1 ${
              activeTab === 'list' ? 'text-[#8C7318]' : ''
            }`}
            title="My List / Favourites"
          >
            <Heart className={`w-5 h-5 stroke-[1.75] transition-colors ${favCount > 0 ? 'fill-red-500 text-red-500' : 'text-gray-600 hover:text-red-500'}`} />
            {favCount > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-red-500 text-white font-poppins text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                {favCount}
              </span>
            )}
          </Link>

          <Link
            href="/list"
            className={`relative hover:text-black transition-colors p-1 ${
              activeTab === 'list' ? 'text-[#8C7318]' : ''
            }`}
            title="My List (Selected Items)"
          >
            <ClipboardList className="w-5 h-5 stroke-[1.75]" />
            {requestCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#8C7318] text-white font-poppins text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {requestCount}
              </span>
            )}
          </Link>

          <Link href="/account" className="hover:text-black transition-colors p-1" title="Account Profile">
            <User className="w-5 h-5 stroke-[1.75]" />
          </Link>
        </div>

      </div>
    </header>
  );
};
