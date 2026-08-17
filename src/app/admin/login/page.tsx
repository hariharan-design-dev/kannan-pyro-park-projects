'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginAdmin } from '@/lib/auth';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both email address and password.');
      return;
    }

    setIsLoading(true);

    try {
      await loginAdmin(trimmedEmail, password);
      setIsLoading(false);
      router.push('/admin/dashboard');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err?.message || 'Invalid email address or password.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#FAF8F6] font-noto select-none">
      
      {/* LEFT PANEL: Approved Admin Krishna Visual Panel */}
      <div className="relative w-full md:w-1/2 min-h-[380px] md:min-h-screen bg-kanna-navy overflow-hidden">
        {/* Approved Admin Chariot Krishna Image Asset */}
        <Image
          src="/assets/admin-krishna.jpg"
          alt="Kanna Pyro Park Admin Krishna Visual"
          fill
          priority
          className="object-cover object-center"
        />

        {/* Bottom Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent z-10" />

        {/* Overlay Brand Text at Bottom Left */}
        <div className="absolute bottom-10 left-8 sm:left-12 right-8 z-20 space-y-2 text-white">
          <span className="font-poppins text-xs font-semibold text-kanna-gold uppercase tracking-widest block">
            KANNA PYRO PARK ADMIN
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.18]">
            Management & Order <br />
            Control.
          </h2>
        </div>
      </div>

      {/* RIGHT PANEL: Approved Admin Login Form Panel */}
      <div className="w-full md:w-1/2 flex flex-col justify-between p-6 sm:p-12 lg:p-16 min-h-screen bg-[#FAF8F6]">
        
        {/* Top Navigation Link */}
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
          
          {/* Header */}
          <div className="space-y-1.5">
            <span className="font-poppins text-[11px] font-semibold text-gray-400 uppercase tracking-widest block">
              ADMINISTRATOR ACCESS
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Admin Portal
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              Sign in with your administrative credentials to manage store operations.
            </p>
          </div>

          {/* Validation Error Feedback */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-xs font-poppins font-medium">
              {errorMessage}
            </div>
          )}

          {/* Admin Form (Email Address + Password) */}
          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            
            {/* Field 1: Email Address */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kannanpyropark@gmail.com"
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                required
                autoComplete="email"
              />
            </div>

            {/* Field 2: Password */}
            <div className="space-y-1.5">
              <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 pr-11 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-kanna-gold focus:ring-1 focus:ring-kanna-gold/30 transition-all"
                  required
                  autoComplete="current-password"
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

            {/* Admin Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full font-poppins font-semibold text-sm py-3.5 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 pt-3 ${
                isLoading
                  ? 'bg-stone-300 text-stone-600 cursor-not-allowed'
                  : 'bg-kanna-gold hover:bg-kanna-goldHover text-white'
              }`}
            >
              <span>{isLoading ? 'Authenticating...' : 'Login to Dashboard'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Bottom Security Note */}
          <div className="pt-6 flex items-center justify-center gap-1.5 text-[11px] font-noto text-gray-400 border-t border-gray-200/60">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            <span>Authorized administrator access only. All actions are logged.</span>
          </div>

        </div>

        {/* Footer spacing balance */}
        <div className="h-4" />

      </div>

    </div>
  );
}
