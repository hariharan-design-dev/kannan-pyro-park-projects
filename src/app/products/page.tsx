'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CustomerHeader } from '@/components/layout/customer-header';
import { EmptyImageSlot } from '@/components/ui/empty-image-slot';
import { Search, Heart, Package, Info, Check, FilterX } from 'lucide-react';

import { getStoredProducts, ProductItem } from '@/lib/products-store';
import { fetchProducts, fetchCategories, CategoryData } from '@/lib/products-service';
import { 
  getFavouriteProductIds, 
  toggleFavouriteProduct, 
  addFavouriteProduct, 
  FAVOURITES_EVENT_NAME 
} from '@/lib/favourites-store';

const ABS_MIN_PRICE = 0;
const ABS_MAX_PRICE = 100000;

export default function CustomerProductsPage() {
  const router = useRouter();

  // Load products dynamically from Supabase database
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<{ label: string; slug: string }[]>([
    { label: 'All Products', slug: 'all' }
  ]);

  React.useEffect(() => {
    async function loadData() {
      try {
        const dbProducts = await fetchProducts();
        setProducts(dbProducts || []);

        const dbCategories = await fetchCategories();
        if (dbCategories && dbCategories.length > 0) {
          const mapped = [{ label: 'All Products', slug: 'all' }, ...dbCategories.map((c) => ({ label: c.name, slug: c.slug }))];
          setCategoriesList(mapped);
        }
      } catch (err) {
        console.error('Failed to load catalogue products:', err);
        setProducts([]);
      }
    }
    loadData();
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [minPrice, setMinPrice] = useState(ABS_MIN_PRICE);
  const [maxPrice, setMaxPrice] = useState(ABS_MAX_PRICE);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'low-high' | 'high-low'>('featured');
  
  // Initial reference match state (p1, p2, p7, p8 are marked 'Added')
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({
    p1: true,
    p2: true,
    p7: true,
    p8: true,
  });
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  // Dynamic minimum request value default ₹3,000
  const [minimumRequestAmount] = useState(3000);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Search Filter
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
          query === '' ||
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);

        // Category Filter
        const matchesCategory =
          selectedCategory === 'all' || product.categorySlug === selectedCategory;

        // Price Filter (Strict Numeric Range Comparison)
        const numericPrice = Number(product.price);
        const matchesPrice = numericPrice >= minPrice && numericPrice <= maxPrice;

        // Stock Filter
        const matchesStock = !inStockOnly || product.stockStatus === 'In Stock' || (product.stock && product.stock > 0);

        return matchesSearch && matchesCategory && matchesPrice && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy === 'low-high') return a.price - b.price;
        if (sortBy === 'high-low') return b.price - a.price;
        return 0;
      });
  }, [products, searchQuery, selectedCategory, minPrice, maxPrice, inStockOnly, sortBy]);

  const requestCount = useMemo(() => {
    return Object.values(addedItems).filter(Boolean).length;
  }, [addedItems]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const pendingAddId = localStorage.getItem('kanna_pending_add_id');
      if (pendingAddId) {
        setAddedItems((prev) => ({ ...prev, [pendingAddId]: true }));
        localStorage.removeItem('kanna_pending_add_id');
      }
    }
  }, []);

  const toggleAddToList = (id: string) => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
      if (!isLoggedIn && !addedItems[id]) {
        router.push(`/login?returnTo=${encodeURIComponent('/products')}&action=add&id=${id}`);
        return;
      }
    }
    setAddedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Reactive Favourites State
  const [favIds, setFavIds] = useState<string[]>([]);

  React.useEffect(() => {
    async function loadFavs() {
      try {
        const { syncFavouritesWithSupabase } = await import('@/lib/favourites-store');
        await syncFavouritesWithSupabase();
      } catch (err) {
        // Fallback to local cache
      }
      setFavIds(getFavouriteProductIds());

      // Resolve pending favourite action after login
      if (typeof window !== 'undefined') {
        const pendingFavId = localStorage.getItem('kanna_pending_favourite_id');
        if (pendingFavId) {
          addFavouriteProduct(pendingFavId);
          localStorage.removeItem('kanna_pending_favourite_id');
          setFavIds(getFavouriteProductIds());
        }
      }
    }

    loadFavs();

    const handleUpdate = () => {
      setFavIds(getFavouriteProductIds());
    };
    window.addEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(FAVOURITES_EVENT_NAME, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleToggleFavourite = (id: string) => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
      const currentlyFav = favIds.includes(id);
      if (!isLoggedIn && !currentlyFav) {
        router.push(`/login?returnTo=${encodeURIComponent('/products')}&action=favourite&id=${id}`);
        return;
      }
    }
    toggleFavouriteProduct(id);
    setFavIds(getFavouriteProductIds());
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setMinPrice(ABS_MIN_PRICE);
    setMaxPrice(ABS_MAX_PRICE);
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto">
      {/* Logged-In Customer Header Navigation */}
      <CustomerHeader activeTab="products" requestCount={requestCount} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Breadcrumb & Header Title Area */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-noto text-gray-400">
            <Link href="/" className="hover:text-gray-700 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">Products</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1">
              <span className="font-poppins text-xs font-bold text-[#8C7318] uppercase tracking-widest block">
                KANNA COLLECTION
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">
                Explore Our Fireworks
              </h1>
              <p className="font-noto text-xs sm:text-sm text-gray-500 font-light max-w-xl leading-relaxed">
                Discover premium fireworks across categories, styles and celebration needs. <br className="hidden sm:inline" />
                Handcrafted safely in Sivakasi.
              </p>
            </div>

            {/* Total Count Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-stone-100 px-4 py-2 rounded-full text-xs font-poppins font-medium text-gray-600 border border-stone-200/60 shrink-0">
              <Package className="w-4 h-4 text-[#8C7318]" />
              <span>120+ Products</span>
            </div>
          </div>
        </div>

        <hr className="border-gray-200/80" />

        {/* Search Bar & Quick Category Pills */}
        <div className="space-y-4">
          {/* Full Width Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, categories, or styles..."
              className="w-full bg-white border border-gray-300 rounded-lg pl-11 pr-4 py-3 text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all shadow-xs"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
          </div>

          {/* Horizontal Quick Category Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {categoriesList.map((pill) => {
              const isActive = selectedCategory === pill.slug;
              return (
                <button
                  key={pill.slug}
                  onClick={() => setSelectedCategory(pill.slug)}
                  className={`font-poppins text-xs font-semibold px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#786912] text-white shadow-xs'
                      : 'bg-white border border-gray-300 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimum Request Amount Notice Banner */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-3.5 flex items-center justify-between gap-4 text-xs font-noto text-amber-900">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-[#8C7318] shrink-0" />
            <span>
              <strong className="font-poppins font-semibold">Minimum Request Threshold:</strong> Submissions require a total of at least <strong>₹{minimumRequestAmount.toLocaleString()}</strong> across selected products.
            </span>
          </div>
          <Link href="/requests" className="font-poppins font-bold text-[#8C7318] hover:underline shrink-0">
            View Request List →
          </Link>
        </div>

        {/* Main Body: Left Sidebar Filters + Right Product Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          
          {/* LEFT SIDEBAR FILTERS (Desktop) */}
          <aside className="lg:col-span-3 space-y-7 pr-2 hidden lg:block">
            
            {/* CATEGORIES Checkbox List */}
            <div className="space-y-3">
              <h3 className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider">
                CATEGORIES
              </h3>
              <div className="space-y-2.5 text-xs font-noto text-gray-700">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategory === 'all'}
                    onChange={() => setSelectedCategory('all')}
                    className="w-4 h-4 rounded text-[#786912] focus:ring-[#786912]"
                  />
                  <span className="font-semibold text-gray-900">All Categories</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategory === 'flower-pots'}
                    onChange={() => setSelectedCategory('flower-pots')}
                    className="w-4 h-4 rounded text-[#786912] focus:ring-[#786912]"
                  />
                  <span>Flower Pots (24)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategory === 'sparklers'}
                    onChange={() => setSelectedCategory('sparklers')}
                    className="w-4 h-4 rounded text-[#786912] focus:ring-[#786912]"
                  />
                  <span>Sparklers (18)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategory === 'aerial-shots'}
                    onChange={() => setSelectedCategory('aerial-shots')}
                    className="w-4 h-4 rounded text-[#786912] focus:ring-[#786912]"
                  />
                  <span>Aerial Shells (32)</span>
                </label>
              </div>
            </div>

            <hr className="border-gray-200" />

            {/* PRICE RANGE Slider & Inputs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider">
                  PRICE RANGE
                </h3>
                <span className="font-poppins text-[11px] font-semibold text-[#8C7318]">
                  ₹{minPrice} - ₹{maxPrice}
                </span>
              </div>
              
              {/* Interactive Dual Slider Track */}
              <div className="relative py-2.5 select-none h-7 flex items-center">
                {/* Base Track */}
                <div className="w-full h-1.5 bg-stone-200 rounded-full relative">
                  {/* Highlighted Active Range Fill */}
                  <div
                    className="absolute h-full bg-[#786912] rounded-full"
                    style={{
                      left: `${Math.max(0, Math.min(100, ((minPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}%`,
                      right: `${Math.max(0, Math.min(100, 100 - ((maxPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}%`,
                    }}
                  />
                </div>

                {/* Min Price Slider Handle Input */}
                <input
                  type="range"
                  min={ABS_MIN_PRICE}
                  max={ABS_MAX_PRICE}
                  step={10}
                  value={minPrice}
                  onChange={(e) => {
                    const val = Math.min(Number(e.target.value), maxPrice - 20);
                    setMinPrice(val);
                  }}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer z-20"
                />

                {/* Max Price Slider Handle Input */}
                <input
                  type="range"
                  min={ABS_MIN_PRICE}
                  max={ABS_MAX_PRICE}
                  step={10}
                  value={maxPrice}
                  onChange={(e) => {
                    const val = Math.max(Number(e.target.value), minPrice + 20);
                    setMaxPrice(val);
                  }}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer z-20"
                />

                {/* Visual Min Thumb Handle */}
                <div
                  className="w-4 h-4 bg-white border-2 border-[#786912] rounded-full absolute top-1/2 -translate-y-1/2 shadow-xs pointer-events-none z-10 transition-all"
                  style={{
                    left: `calc(${Math.max(0, Math.min(100, ((minPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}% - 8px)`,
                  }}
                />

                {/* Visual Max Thumb Handle */}
                <div
                  className="w-4 h-4 bg-white border-2 border-[#786912] rounded-full absolute top-1/2 -translate-y-1/2 shadow-xs pointer-events-none z-10 transition-all"
                  style={{
                    left: `calc(${Math.max(0, Math.min(100, ((maxPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}% - 8px)`,
                  }}
                />
              </div>

              {/* Min - Max Input Boxes */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-md px-2.5 py-1.5 text-xs flex-1">
                  <span className="text-gray-400 font-semibold">₹</span>
                  <input
                    type="number"
                    min={ABS_MIN_PRICE}
                    max={maxPrice - 20}
                    value={minPrice}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!isNaN(val)) {
                        setMinPrice(Math.min(Math.max(val, ABS_MIN_PRICE), maxPrice - 20));
                      }
                    }}
                    className="w-full focus:outline-none text-gray-800 font-semibold"
                  />
                </div>
                <span className="text-gray-400 text-xs font-semibold text-center">-</span>
                <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-md px-2.5 py-1.5 text-xs flex-1">
                  <span className="text-gray-400 font-semibold">₹</span>
                  <input
                    type="number"
                    min={minPrice + 20}
                    max={ABS_MAX_PRICE}
                    value={maxPrice}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!isNaN(val)) {
                        setMaxPrice(Math.max(Math.min(val, ABS_MAX_PRICE), ABS_MAX_PRICE));
                      }
                    }}
                    className="w-full focus:outline-none text-gray-800 font-semibold"
                  />
                </div>
              </div>
            </div>

            <hr className="border-gray-200" />

            {/* AVAILABILITY Checkbox */}
            <div className="space-y-3">
              <h3 className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider">
                AVAILABILITY
              </h3>
              <div className="space-y-2 text-xs font-noto text-gray-700">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded text-[#786912]"
                  />
                  <span>In Stock</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded text-[#786912]" />
                  <span>Pre-order</span>
                </label>
              </div>
            </div>

            {/* Clear All Filters Button */}
            <div className="pt-2">
              <button
                onClick={handleClearFilters}
                className="w-full bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-poppins text-xs font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <FilterX className="w-3.5 h-3.5 text-gray-500" />
                <span>Clear All Filters</span>
              </button>
            </div>

          </aside>

          {/* RIGHT PRODUCT CARDS GRID */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Product Cards Grid (4 Columns on Desktop) */}
            {filteredProducts.length === 0 ? (
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-12 text-center space-y-3">
                <p className="font-serif font-bold text-lg text-gray-800">No matching fireworks found</p>
                <p className="font-noto text-xs text-gray-500">Try adjusting your search or category filters.</p>
                <button
                  onClick={handleClearFilters}
                  className="mt-2 bg-[#8C7318] text-white font-poppins text-xs px-4 py-2 rounded-md font-semibold"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {filteredProducts.map((product) => {
                  const isAdded = !!addedItems[product.id];
                  const isLiked = favIds.includes(product.id);

                  return (
                    <div
                      key={product.id}
                      className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group"
                    >
                      <div>
                        {/* Image Container with Badges - Clickable to Product Details */}
                        <Link href={`/products/${product.slug || product.id}`} className="relative w-full h-48 bg-stone-100 overflow-hidden block">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <EmptyImageSlot
                              aspectRatio="square"
                              label={product.category}
                              className="w-full h-full"
                            />
                          )}

                          {/* Top-Left Badge if present */}
                          {product.badge && (
                            <span className="absolute top-2.5 left-2.5 bg-black text-white text-[10px] font-poppins font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs z-10">
                              {product.badge}
                            </span>
                          )}

                          {/* Top-Right Heart Wishlist / Favourite Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleToggleFavourite(product.id);
                            }}
                            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center text-gray-400 hover:text-red-500 transition-all active:scale-90 z-20"
                            title={isLiked ? "Remove from Favourites" : "Save to Favourites"}
                          >
                            <Heart
                              className={`w-4 h-4 transition-colors ${
                                isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'
                              }`}
                            />
                          </button>
                        </Link>

                        {/* Product Info below image */}
                        <div className="p-3.5 space-y-1.5">
                          <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            {product.category}
                          </span>

                          <Link href={`/products/${product.slug}`}>
                            <h3 className="font-serif font-bold text-base text-gray-900 group-hover:text-[#8C7318] transition-colors line-clamp-1">
                              {product.name}
                            </h3>
                          </Link>

                          <p className="font-noto text-xs text-gray-500 line-clamp-2 font-light">
                            {product.description}
                          </p>
                        </div>
                      </div>

                      {/* Card Footer: Price & Add Button */}
                      <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between border-t border-gray-100">
                        <span className="font-poppins font-bold text-sm text-gray-900">
                          ₹{product.price}
                        </span>

                        {product.stockStatus === 'Out of Stock' || (product.stockQuantity ?? product.stock ?? 0) <= 0 ? (
                          <button
                            disabled
                            className="font-poppins font-semibold text-xs px-3.5 py-1.5 rounded-full bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed"
                          >
                            Out of Stock
                          </button>
                        ) : (
                          <button
                            onClick={() => toggleAddToList(product.id)}
                            className={`font-poppins font-semibold text-xs px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1 ${
                              isAdded
                                ? 'bg-[#D4A338] text-black font-bold'
                                : 'bg-black hover:bg-gray-800 text-white'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <span>Added</span>
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              </>
                            ) : (
                              <>
                                <span>Add to List</span>
                                <span className="text-xs">+</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls matching reference screenshot */}
            <div className="flex items-center justify-center gap-1.5 pt-6 font-poppins text-xs font-semibold">
              <span className="w-8 h-8 rounded-md bg-stone-800 text-white flex items-center justify-center cursor-pointer">
                1
              </span>
              <span className="w-8 h-8 rounded-md bg-stone-100 text-gray-700 hover:bg-stone-200 flex items-center justify-center cursor-pointer">
                2
              </span>
              <span className="w-8 h-8 rounded-md bg-stone-100 text-gray-700 hover:bg-stone-200 flex items-center justify-center cursor-pointer">
                3
              </span>
              <span className="w-8 h-8 text-gray-400 flex items-center justify-center">...</span>
              <span className="w-8 h-8 rounded-md bg-stone-100 text-gray-700 hover:bg-stone-200 flex items-center justify-center cursor-pointer">
                12
              </span>
              <span className="w-8 h-8 rounded-md bg-stone-100 text-gray-700 hover:bg-stone-200 flex items-center justify-center cursor-pointer">
                ›
              </span>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
