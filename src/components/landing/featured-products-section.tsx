'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { fetchProducts } from '@/lib/products-service';

export const FeaturedProductsSection: React.FC = () => {
  const [products, setProducts] = useState<any[]>([
    {
      id: 'p1',
      slug: 'flower-pots-big',
      category: 'FLOWER POTS',
      title: 'Flower Pots Big',
      description: 'Long duration colorful fountain',
      price: 450,
      image: '/assets/prod-flower-pots-big.jpg',
    },
    {
      id: 'p5',
      slug: 'sky-shot',
      category: 'AERIAL SHOTS',
      title: 'Sky Shot',
      description: 'Multi-shot sky aerial repeater',
      price: 850,
      image: '/assets/prod-sky-shot.jpg',
    },
    {
      id: 'p2',
      slug: 'rocket-classic',
      category: 'ROCKETS',
      title: 'Rocket Classic',
      description: 'High altitude sound rocket',
      price: 380,
      image: '/assets/prod-rocket-classic.jpg',
    },
    {
      id: 'p3',
      slug: 'ground-chakkar-deluxe',
      category: 'GROUND CHAKKARS',
      title: 'Ground Chakkar',
      description: 'Continuous spinning ground wheel',
      price: 280,
      image: '/assets/prod-ground-chakkar.jpg',
    },
  ]);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const dbProducts = await fetchProducts();
        if (dbProducts && dbProducts.length > 0) {
          const mapped = dbProducts.slice(0, 4).map((p) => ({
            id: p.id,
            slug: p.slug || p.id,
            category: p.categoryTag || p.category.toUpperCase(),
            title: p.name,
            description: p.description,
            price: p.price,
            image: p.image,
          }));
          setProducts(mapped);
        }
      } catch (err) {
        // Fallback to static
      }
    }
    loadFeatured();
  }, []);

  return (
    <section className="py-20 bg-white border-t border-gray-100 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
        <span className="font-poppins text-xs font-bold text-kanna-gold uppercase tracking-widest block">
          FEATURED PRODUCTS
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-dark leading-tight">
          Featured Fireworks
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((prod, idx) => (
          <div 
            key={idx} 
            className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="space-y-3">
              {/* Product Image Container with Wishlist Icon */}
              <div className="relative w-full h-48 rounded-lg overflow-hidden bg-stone-100">
                <Image
                  src={prod.image}
                  alt={prod.title}
                  fill
                  className="object-cover"
                />
                <button className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 shadow-sm flex items-center justify-center text-gray-500 hover:text-red-500 transition-colors">
                  <Heart className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  {prod.category}
                </span>
                <h3 className="font-serif font-bold text-base text-brand-dark">
                  {prod.title}
                </h3>
                <p className="font-noto text-xs text-gray-500">
                  {prod.description}
                </p>
              </div>

              <div className="pt-2 font-poppins font-extrabold text-base text-brand-dark">
                ₹{prod.price}
              </div>
            </div>

            <div className="pt-4">
              <Link href="/products" className="block w-full">
                <button className="w-full bg-kanna-gold hover:bg-kanna-goldHover text-black font-poppins font-semibold text-xs py-2.5 rounded-md transition-colors shadow-sm">
                  Add to List
                </button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
