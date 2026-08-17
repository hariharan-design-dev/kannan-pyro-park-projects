'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signupCustomer } from '@/lib/auth';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';

export default function CustomerSignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !mobileNumber.trim() || !address.trim() || !password) {
      setErrorMessage('Please fill in all required registration fields.');
      return;
    }

    setIsLoading(true);

    try {
      await signupCustomer({
        username: name,
        fullName: name,
        mobile: mobileNumber,
        address,
        password,
      });

      setIsLoading(false);
      router.push('/products');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err?.message || 'Failed to create account. Please try again.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#FAF8F6] font-noto select-none">
      
      {/* LEFT PANEL: Approved Signup Krishna Visual Panel */}
      <div className="relative w-full md:w-1/2 min-h-[380px] md:min-h-screen bg-kanna-navy overflow-hidden">
        {/* Approved Sunset Balcony Krishna Image Asset */}
        <Image
          src="/assets/signup-krishna.jpg"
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
            Join the Kanna <br />
            family.
          </h2>
        </div>
      </div>

      {/* RIGHT PANEL: Approved Signup Form Panel */}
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
          
          {/* Error Notification Banner */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2.5 shadow-2xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Header */}
          <div className="space-y-1.5">
            <span className="font-poppins text-[11px] font-semibold text-gray-400 uppercase tracking-widest block">
              CREATE ACCOUNT
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Create an Account
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              Register to submit fireworks orders and track your order status.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            
            {/* Field 1: User Name */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                USER NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                required
              />
            </div>

            {/* Field 2: Mobile Number */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                MOBILE NUMBER
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                pattern="[0-9]{10}"
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                required
              />
            </div>

            {/* Field 3: Full Address */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                FULL ADDRESS
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="7/360, Barathi Nagar, Valluvar Street, Virudhunagar, Tamil Nadu 626123"
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all min-h-[90px] resize-none"
                required
              />
            </div>

            {/* Field 4: Password */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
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

            {/* Create Account Button */}
            <button
              type="submit"
              className="w-full bg-kanna-gold hover:bg-kanna-goldHover text-white font-poppins font-semibold text-sm py-3.5 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 pt-3"
            >
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Navigation to Login */}
          <div className="text-center font-noto text-xs text-gray-500 pt-2">
            Already have an account?{' '}
            <Link href="/login" className="font-poppins font-bold text-kanna-gold hover:underline">
              Login
            </Link>
          </div>

          {/* Bottom Trust/Security Note */}
          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] font-noto text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            <span>Your address is used for offline request confirmation and delivery.</span>
          </div>

        </div>

        {/* Footer spacing balance */}
        <div className="h-4" />

      </div>

    </div>
  );
}
