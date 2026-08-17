'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { loginCustomer } from '@/lib/auth';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Info, AlertCircle } from 'lucide-react';

function CustomerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const action = searchParams.get('action');
  const isAddAction = action === 'add';
  const isFavAction = action === 'favourite';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    setIsLoading(true);

    try {
      await loginCustomer(identifier, password);

      const returnTo = searchParams.get('returnTo') || '/products';
      const actionParam = searchParams.get('action');
      const idParam = searchParams.get('id');

      if (actionParam === 'add' && idParam) {
        localStorage.setItem('kanna_pending_add_id', idParam);
      }
      if (actionParam === 'favourite' && idParam) {
        localStorage.setItem('kanna_pending_favourite_id', idParam);
      }

      setIsLoading(false);
      router.push(returnTo);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err?.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#FAF8F6] font-noto select-none">
      
      {/* LEFT PANEL: Approved Krishna Visual Panel */}
      <div className="relative w-full md:w-1/2 min-h-[380px] md:min-h-screen bg-kanna-navy overflow-hidden">
        {/* Approved Standing Krishna Image Asset */}
        <Image
          src="/assets/login-krishna.jpg"
          alt="Kanna Pyro Park Krishna Visual"
          fill
          priority
          className="object-cover object-center"
        />

        {/* Bottom Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent z-10" />

        {/* Overlay Brand Text at Bottom Left */}
        <div className="absolute bottom-10 left-8 sm:left-12 right-8 z-20 space-y-2 text-white">
          <span className="font-poppins text-xs font-semibold text-kanna-gold uppercase tracking-widest block">
            KANNA PYRO PARK
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.18]">
            Celebrations, crafted with <br />
            trust.
          </h2>
        </div>
      </div>

      {/* RIGHT PANEL: Approved Login Form Panel */}
      <div className="w-full md:w-1/2 flex flex-col justify-between p-6 sm:p-12 lg:p-16 min-h-screen bg-[#FAF8F6]">
        
        {/* Top Navigation */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-poppins font-medium text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Kanna</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="max-w-md w-full mx-auto my-auto py-8 space-y-6">
          
          {/* Action & Error Notification Banners */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2.5 shadow-2xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          {isAddAction && !errorMessage && (
            <div className="bg-amber-50/90 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2.5 shadow-2xs">
              <Info className="w-4 h-4 text-[#8C7318] shrink-0" />
              <span>Please log in to add products to your order list.</span>
            </div>
          )}
          {isFavAction && !errorMessage && (
            <div className="bg-amber-50/90 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2.5 shadow-2xs">
              <Info className="w-4 h-4 text-[#8C7318] shrink-0" />
              <span>Please log in to save products to your favorites list.</span>
            </div>
          )}

          {/* Header */}
          <div className="space-y-1.5">
            <span className="font-poppins text-[11px] font-semibold text-gray-400 uppercase tracking-widest block">
              WELCOME BACK
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Welcome to Kanna
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              Sign in to access your account, saved products and orders.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            
            {/* Field 1: Mobile Number or Email */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                MOBILE NUMBER OR EMAIL
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your mobile number or email"
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                required
              />
            </div>

            {/* Field 2: Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  PASSWORD
                </label>
                <Link
                  href="/forgot-password"
                  className="font-noto text-xs text-gray-400 hover:text-kanna-gold transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 pr-11 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-kanna-gold hover:bg-kanna-goldHover text-white font-poppins font-semibold text-sm py-3.5 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 pt-3"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Account Creation Link */}
          <div className="text-center font-noto text-xs text-gray-500 pt-2">
            New to Kanna?{' '}
            <Link href="/signup" className="font-poppins font-bold text-kanna-gold hover:underline">
              Create an Account
            </Link>
          </div>

          {/* Bottom Security Note */}
          <div className="pt-4 flex items-center justify-center gap-1.5 text-[11px] font-noto text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            <span>Your account helps you keep track of your product requests.</span>
          </div>

        </div>

        {/* Footer spacing balance */}
        <div className="h-4" />

      </div>

    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F6] p-8 text-xs font-poppins text-gray-500">Loading login...</div>}>
      <CustomerLoginForm />
    </Suspense>
  );
}
