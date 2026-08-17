import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, PhoneCall, MessageSquare, ArrowRight } from 'lucide-react';

export default function RequestSuccessPage() {
  const generatedRequestId = 'KFW-1024';

  return (
    <div className="min-h-screen flex flex-col bg-brand-light">
      <Header />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full flex items-center justify-center">
        <Card className="p-8 sm:p-10 text-center space-y-6 w-full bg-white border border-gray-200 shadow-xl">
          
          {/* Success Icon */}
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="font-poppins text-xs font-bold text-brand-orange uppercase tracking-wider">
              Submission Confirmed
            </span>
            <h1 className="font-poppins font-extrabold text-3xl text-brand-navy">
              Order Submitted Successfully!
            </h1>
            <p className="font-noto text-sm text-gray-600 max-w-lg mx-auto">
              Your fireworks product order has been generated and transmitted to the Kanna Pyro Park business team in Sivakasi.
            </p>
          </div>

          {/* Request ID Display */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-6 rounded-brand-xl border border-brand-orange/30 space-y-1">
            <span className="text-xs font-poppins font-semibold text-gray-500 uppercase tracking-widest block">
              Your Unique Order Reference ID
            </span>
            <span className="font-poppins font-extrabold text-3xl sm:text-4xl text-brand-navy tracking-wider block">
              {generatedRequestId}
            </span>
          </div>

          <div className="text-xs font-noto text-gray-500 space-y-2 max-w-md mx-auto">
            <p>
              Status: <span className="font-poppins font-bold text-blue-600">NEW ORDER</span>
            </p>
            <p>
              Our sales team will review your shortlist, verify stock availability, and contact you directly via phone or WhatsApp for confirmation.
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/requests">
              <Button variant="primary" size="md" className="gap-2">
                <span>View Order Details</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" size="md">
                <span>Return to Catalogue</span>
              </Button>
            </Link>
          </div>

        </Card>
      </main>

      <Footer />
    </div>
  );
}
