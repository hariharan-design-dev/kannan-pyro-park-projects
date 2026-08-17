import React from 'react';
import { LandingHeader } from '@/components/landing/landing-header';
import { HeroSection } from '@/components/landing/hero-section';
import { FeatureStrip } from '@/components/landing/feature-strip';
import { AboutSection } from '@/components/landing/about-section';
import { CategoriesSection } from '@/components/landing/categories-section';
import { FeaturedProductsSection } from '@/components/landing/featured-products-section';
import { ContactLocationSection } from '@/components/landing/contact-location-section';
import { FinalCTASection } from '@/components/landing/final-cta-section';
import { LandingFooter } from '@/components/landing/landing-footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-dark overflow-x-hidden font-noto">
      {/* 01. Header */}
      <LandingHeader cartCount={0} />

      {/* 02. Hero Section */}
      <HeroSection />

      {/* 03. Feature Strip */}
      <FeatureStrip />

      {/* 04. About Section */}
      <AboutSection />

      {/* 05 & 06. Categories Section */}
      <CategoriesSection />

      {/* 07. Featured Products Section */}
      <FeaturedProductsSection />

      {/* 08. Contact & Location Section */}
      <ContactLocationSection />

      {/* 09. Final CTA Banner */}
      <FinalCTASection />

      {/* 10. Footer */}
      <LandingFooter />
    </div>
  );
}
