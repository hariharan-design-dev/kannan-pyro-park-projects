'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { fetchCategories } from '@/lib/products-service';

export const CategoriesSection: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    async function loadCats() {
      try {
        const dbCats = await fetchCategories();
        if (dbCats && dbCats.length > 0) {
          const defaultImages: Record<string, string> = {
            'flower-pots': '/assets/cat-flower-pots.jpg',
            'sparklers': '/assets/cat-sparklers.jpg',
            'rockets': '/assets/cat-rockets.jpg',
            'ground-chakkars': '/assets/cat-ground-chakkars.jpg',
            'fancy-novelties': '/assets/cat-fancy-novelties.jpg',
            'aerial-shots': '/assets/cat-aerial-shots.jpg',
            'kids-special': '/assets/cat-kids-special.jpg',
            'gift-boxes': '/assets/cat-gift-boxes.jpg',
          };

          const mapped = dbCats.map((c: any) => ({
            title: c.name,
            subtitle: c.description || 'Premium Sivakasi fireworks',
            image: defaultImages[c.slug] || '/assets/cat-flower-pots.jpg',
          }));
          setCategories(mapped);
        }
      } catch (err) {
        // Fallback to static
      }
    }
    loadCats();
  }, []);

  return (
    <section id="categories" className="py-20 bg-white px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
        <span className="font-poppins text-xs font-bold text-kanna-gold uppercase tracking-widest block">
          CATEGORIES
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark leading-tight">
          Explore Our Fireworks <br />
          Categories
        </h2>
        <p className="font-noto text-sm text-gray-500 font-light">
          Discover our wide range of premium fireworks categories, designed to bring shine and sparkle to your celebrations.
        </p>
      </div>

      {/* 8 Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat, idx) => (
          <Link href="/products" key={idx} className="group">
            <div className="bg-kanna-cream border border-kanna-border rounded-xl p-4 flex flex-col justify-between h-full transition-transform duration-200 group-hover:-translate-y-1 group-hover:shadow-md">
              <div className="space-y-4">
                {/* Image Container */}
                <div className="relative w-full h-44 rounded-lg overflow-hidden bg-stone-200">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-lg text-brand-dark group-hover:text-kanna-gold transition-colors">
                    {cat.title}
                  </h3>
                  <p className="font-noto text-xs text-gray-500">
                    {cat.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-1 font-poppins text-xs font-semibold text-kanna-gold group-hover:translate-x-1 transition-transform">
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* View All Categories Link */}
      <div className="text-center pt-12">
        <Link 
          href="/products" 
          className="inline-flex items-center gap-2 font-poppins font-semibold text-sm text-kanna-gold hover:text-kanna-goldHover transition-colors border-b border-kanna-gold pb-0.5"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
};
