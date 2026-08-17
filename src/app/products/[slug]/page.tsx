'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { CustomerHeader } from '@/components/layout/customer-header';
import { Heart, ArrowRight, ArrowLeft, Minus, Plus, Star, ShieldCheck, Package } from 'lucide-react';
import { SocialBrandLinks } from '@/components/ui/social-icons';
import { getProductByIdOrSlug, ProductItem } from '@/lib/products-store';
import { fetchProductByIdOrSlug } from '@/lib/products-service';
import { 
  isProductFavourited, 
  toggleFavouriteProduct, 
  addFavouriteProduct, 
  FAVOURITES_EVENT_NAME 
} from '@/lib/favourites-store';

export default function CustomerProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = (params?.slug as string) || '';

  // Dynamically load product from Supabase database by slug OR id
  const [product, setProduct] = useState<ProductItem | undefined>(undefined);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (rawSlug) {
        try {
          const dbProd = await fetchProductByIdOrSlug(rawSlug);
          setProduct(dbProd || undefined);
        } catch (err) {
          console.error('Failed to load product by slug:', err);
          setProduct(undefined);
        }
      }
      setIsLoaded(true);
    }
    loadProduct();
  }, [rawSlug]);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [requestCount, setRequestCount] = useState(1);

  useEffect(() => {
    if (product && typeof window !== 'undefined') {
      const targetId = product.id;

      async function initFavs() {
        try {
          const { syncFavouritesWithSupabase } = await import('@/lib/favourites-store');
          await syncFavouritesWithSupabase();
        } catch (e) {}
        setIsFav(isProductFavourited(targetId));

        const pendingFavId = localStorage.getItem('kanna_pending_favourite_id');
        if (pendingFavId === targetId) {
          addFavouriteProduct(targetId);
          localStorage.removeItem('kanna_pending_favourite_id');
          setIsFav(true);
        }
      }

      initFavs();

      const handleUpdate = () => {
        setIsFav(isProductFavourited(targetId));
      };
      window.addEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
      window.addEventListener('storage', handleUpdate);

      const pendingAddId = localStorage.getItem('kanna_pending_add_id');
      if (pendingAddId === product.id) {
        setIsAdded(true);
        setRequestCount((prev) => prev + 1);
        localStorage.removeItem('kanna_pending_add_id');
      }

      return () => {
        window.removeEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
        window.removeEventListener('storage', handleUpdate);
      };
    }
  }, [product]);

  const handleToggleFavourite = () => {
    if (!product) return;
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
      if (!isLoggedIn && !isFav) {
        router.push(`/login?returnTo=${encodeURIComponent(`/products/${product.slug || product.id}`)}&action=favourite&id=${product.id}`);
        return;
      }
    }
    toggleFavouriteProduct(product.id);
    setIsFav(isProductFavourited(product.id));
  };

  const handleQuantityDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleQuantityIncrease = () => {
    setQuantity(quantity + 1);
  };

  const handleAddToList = () => {
    if (!product) return;
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
      if (!isLoggedIn) {
        const currentPath = `/products/${product.slug || product.id}`;
        router.push(`/login?returnTo=${encodeURIComponent(currentPath)}&action=add&id=${product.id}`);
        return;
      }
    }
    setIsAdded(true);
    setRequestCount((prev) => prev + 1);
  };

  // Loading state
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto">
        <CustomerHeader activeTab="products" />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-16 text-center text-xs font-poppins text-gray-400">
          Loading product details...
        </main>
      </div>
    );
  }

  // Not Found State (NO fallback to arbitrary product)
  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto select-none">
        <CustomerHeader activeTab="products" />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full text-center space-y-4 my-auto">
          <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400">
            <Package className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-bold text-gray-900">Product Not Found</h1>
            <p className="font-noto text-xs text-gray-500 max-w-md mx-auto">
              The product you requested does not exist or may have been updated.
            </p>
          </div>
          <div className="pt-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold px-6 py-3 rounded-xl shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Products</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const productImages = product.images && product.images.length > 0 ? product.images : [product.image];
  const activeImage = productImages[selectedImageIndex] || productImages[0] || product.image;

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto select-none">
      {/* Customer Header */}
      <CustomerHeader activeTab="products" requestCount={requestCount} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-noto text-gray-400">
          <Link href="/" className="hover:text-gray-700 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-gray-700 transition-colors">Products</Link>
          <span>/</span>
          <Link href={`/products?category=${product.categorySlug}`} className="hover:text-gray-700 transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-gray-800 font-medium">{product.name}</span>
        </div>

        {/* Product Details Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
          
          {/* LEFT COLUMN: Multiple Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Large Main Product Image Box */}
            <div className="relative w-full h-[420px] sm:h-[500px] bg-[#F4F1EA] rounded-2xl overflow-hidden shadow-2xs flex items-center justify-center p-6">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                className="object-contain p-4"
              />

              {/* Wishlist Heart Icon Top-Right */}
              <button
                type="button"
                onClick={handleToggleFavourite}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center text-gray-400 hover:text-red-500 transition-all active:scale-90 z-20"
                title={isFav ? "Remove from Favourites" : "Save to Favourites"}
              >
                <Heart
                  className={`w-5 h-5 transition-colors ${
                    isFav ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
                  }`}
                />
              </button>
            </div>

            {/* Thumbnail Row Below Main Image (Dynamic gallery) */}
            {productImages.length > 1 && (
              <div className="flex items-center gap-3">
                {productImages.map((imgUrl, idx) => {
                  const isActive = selectedImageIndex === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-24 h-24 bg-[#F4F1EA] rounded-xl overflow-hidden transition-all ${
                        isActive
                          ? 'ring-2 ring-[#786912] border-2 border-[#786912]'
                          : 'border border-gray-200/80 hover:border-gray-400'
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        className="object-cover p-1"
                      />
                    </button>
                  );
                })}
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Product Information & Action Panel */}
          <div className="lg:col-span-6 space-y-6 lg:pl-4">
            
            {/* Category Tag */}
            {/* Category Tag & Heart Action Header */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-4">
                <span className="font-poppins text-xs font-bold text-[#8C7318] uppercase tracking-widest block">
                  {product.categoryTag || product.category.toUpperCase()}
                </span>

                {/* Favourite Heart Button */}
                <button
                  type="button"
                  onClick={handleToggleFavourite}
                  className="w-10 h-10 rounded-full bg-stone-100 hover:bg-stone-200 border border-stone-200 shadow-2xs flex items-center justify-center transition-all active:scale-90 shrink-0"
                  title={isFav ? "Remove from Favourites" : "Save to Favourites"}
                >
                  <Heart className={`w-5 h-5 transition-colors ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-500 hover:text-red-500'}`} />
                </button>
              </div>

              {/* Product Title */}
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Description */}
            <p className="font-noto text-sm text-gray-600 font-light leading-relaxed">
              {product.description}
            </p>

            {/* Rating Stars */}
            <div className="flex items-center gap-1.5 text-xs text-gray-600 font-poppins">
              <div className="flex items-center text-amber-500 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 stroke-none" />
                ))}
              </div>
              <span className="font-bold text-gray-800 ml-1">{product.rating || 4.8}</span>
              <span className="text-gray-400">({product.reviewsCount || 24} Reviews)</span>
            </div>

            {/* Price Display */}
            <div className="space-y-0.5 pt-1">
              <div className="font-poppins text-3xl sm:text-4xl font-bold text-gray-900">
                ₹{product.price}
              </div>
              <p className="font-noto text-xs text-gray-400 font-light">
                Price shown for product reference.
              </p>
            </div>

            {/* Availability Status */}
            {product.stockStatus === 'Out of Stock' || (product.stockQuantity ?? product.stock ?? 0) <= 0 ? (
              <div className="flex items-center gap-2 font-poppins text-xs font-semibold text-red-600">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span>Out of Stock</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-poppins text-xs font-semibold text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{product.stockStatus || 'In Stock'}</span>
              </div>
            )}

            {/* Quantity Selector & Primary CTA Action Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              
              {/* Quantity Box */}
              <div className="bg-white border border-gray-300 rounded-lg px-3 py-2.5 flex items-center justify-between gap-4 font-poppins text-sm font-semibold min-w-[120px]">
                <button
                  onClick={handleQuantityDecrease}
                  className="text-gray-500 hover:text-black p-1 transition-colors"
                  disabled={quantity <= 1 || product.stockStatus === 'Out of Stock' || (product.stockQuantity ?? product.stock ?? 0) <= 0}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-gray-900 w-4 text-center">{quantity}</span>
                <button
                  onClick={handleQuantityIncrease}
                  className="text-gray-500 hover:text-black p-1 transition-colors"
                  disabled={product.stockStatus === 'Out of Stock' || (product.stockQuantity ?? product.stock ?? 0) <= 0}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Primary Action Gold Button */}
              {product.stockStatus === 'Out of Stock' || (product.stockQuantity ?? product.stock ?? 0) <= 0 ? (
                <button
                  disabled
                  className="flex-1 font-poppins font-semibold text-sm py-3.5 px-8 rounded-lg bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>Out of Stock</span>
                </button>
              ) : (
                <button
                  onClick={handleAddToList}
                  className={`flex-1 font-poppins font-semibold text-sm py-3.5 px-8 rounded-lg shadow-xs transition-all flex items-center justify-center gap-2 ${
                    isAdded
                      ? 'bg-[#D4A338] text-black font-bold'
                      : 'bg-[#C69C2C] hover:bg-[#B58B1E] text-white'
                  }`}
                >
                  <span>{isAdded ? 'Added to Order List ✓' : 'Add to List'}</span>
                  {!isAdded && <ArrowRight className="w-4 h-4" />}
                </button>
              )}
            </div>

            {/* Navigation & Social Actions Row */}
            <div className="flex items-center justify-between pt-1 text-xs">
              
              {/* Underlined Continue Browsing Link */}
              <Link
                href="/products"
                className="font-noto text-gray-500 hover:text-gray-900 underline transition-colors"
              >
                Continue Browsing
              </Link>

              {/* Product Social Brand Icons */}
              <SocialBrandLinks
                size="large"
                youtubeUrl={product.youtubeUrl}
                instagramUrl={product.instagramUrl}
              />

            </div>

            {/* HOW REQUESTING WORKS Supporting Card */}
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-2xl p-6 space-y-4 pt-5 mt-4">
              <h3 className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider">
                HOW REQUESTING WORKS
              </h3>

              <div className="space-y-3 font-noto text-xs text-gray-600 leading-relaxed">
                <div className="flex items-start gap-3">
                  <span className="font-poppins font-bold text-[#8C7318] text-sm shrink-0">01</span>
                  <span>Add desired products and quantities to your request list.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-poppins font-bold text-[#8C7318] text-sm shrink-0">02</span>
                  <span>Submit your request securely without any upfront payment.</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-poppins font-bold text-[#8C7318] text-sm shrink-0">03</span>
                  <span>A Kanna representative will contact you to confirm details.</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
