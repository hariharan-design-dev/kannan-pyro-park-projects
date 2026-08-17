'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CustomerHeader } from '@/components/layout/customer-header';
import { Trash2, Minus, Plus, ArrowRight, Info, Edit2, CheckCircle2, ShoppingBag, Heart } from 'lucide-react';
import { getStoredProducts, ProductItem } from '@/lib/products-store';
import { 
  getFavouriteProductIds, 
  toggleFavouriteProduct, 
  removeFavouriteProduct, 
  FAVOURITES_EVENT_NAME 
} from '@/lib/favourites-store';

export interface ListItem {
  id: string;
  name: string;
  slug?: string;
  category: string;
  price: number;
  unitLabel: string;
  quantity: number;
  image: string;
}

const initialListItems: ListItem[] = [
  {
    id: 'l1',
    name: 'Flower Pots Big',
    category: 'FLOWER POTS',
    price: 420,
    unitLabel: 'unit',
    quantity: 2,
    image: '/assets/list-thumb-1.jpg',
  },
  {
    id: 'l2',
    name: '30cm Electric Sparklers',
    category: 'SPARKLERS',
    price: 150,
    unitLabel: 'box',
    quantity: 3,
    image: '/assets/list-thumb-2.jpg',
  },
  {
    id: 'l3',
    name: 'Premium Sky Lanterns',
    category: 'NOVELTY',
    price: 220,
    unitLabel: 'unit',
    quantity: 1,
    image: '/assets/list-thumb-3.jpg',
  },
  {
    id: 'l4',
    name: 'Grand Finale 60-Shot',
    category: 'AERIALS',
    price: 1340,
    unitLabel: 'unit',
    quantity: 1,
    image: '/assets/list-thumb-4.jpg',
  },
];

export default function CustomerMyListPage() {
  const router = useRouter();

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
      if (!isLoggedIn) {
        router.push('/login?returnTo=/list');
      }
    }
  }, [router]);

  const [favIds, setFavIds] = useState<string[]>([]);
  const [storedProducts, setStoredProducts] = useState<ProductItem[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    async function initFavorites() {
      try {
        const { syncFavouritesWithSupabase } = await import('@/lib/favourites-store');
        await syncFavouritesWithSupabase();
      } catch (err) {
        console.error('Failed to sync favorites with Supabase:', err);
      }

      try {
        const { fetchProducts } = await import('@/lib/products-service');
        const dbProds = await fetchProducts();
        if (dbProds && dbProds.length > 0) {
          setStoredProducts(dbProds);
        } else {
          setStoredProducts(getStoredProducts());
        }
      } catch (err) {
        setStoredProducts(getStoredProducts());
      }
      setFavIds(getFavouriteProductIds());
    }

    initFavorites();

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

  // Map favourited product IDs dynamically
  const items: ListItem[] = useMemo(() => {
    if (favIds.length === 0) return [];
    return storedProducts
      .filter((p) => favIds.includes(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug || p.id,
        category: p.categoryTag || p.category.toUpperCase(),
        price: p.price,
        unitLabel: 'unit',
        quantity: quantities[p.id] || 1,
        image: p.image || '/assets/prod-flower-pots-big.jpg',
      }));
  }, [storedProducts, favIds, quantities]);

  // Dynamic minimum request value from settings (default ₹3,000)
  const [minimumRequestAmount, setMinimumRequestAmount] = useState(3000);
  const [submitError, setSubmitError] = useState<string | null>(null);

  React.useEffect(() => {
    async function loadSettings() {
      try {
        const { getSiteSettings } = await import('@/services/settings-service');
        const settings = await getSiteSettings();
        if (settings?.minimumRequestAmount) {
          setMinimumRequestAmount(settings.minimumRequestAmount);
        }
      } catch (err) {}
    }
    loadSettings();
  }, []);

  // Calculations
  const productsSelectedCount = items.length;
  const totalUnitsCount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const estimatedTotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  const isMinimumSatisfied = estimatedTotal >= minimumRequestAmount;

  // Handlers
  const handleQuantityChange = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 1;
      const updated = Math.max(1, current + delta);
      return { ...prev, [id]: updated };
    });
  };

  const handleRemoveItem = (id: string) => {
    removeFavouriteProduct(id);
  };

  const handleSubmitRequest = async () => {
    if (!isMinimumSatisfied || items.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const { createCustomerOrder } = await import('@/lib/requests-service');
      await createCustomerOrder({
        customerNote: '',
        items: items.map((item) => ({
          productId: item.id,
          productName: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      });

      // Clear List and navigate to My Orders page
      favIds.forEach((id) => removeFavouriteProduct(id));
      setIsSubmitting(false);
      router.push('/requests');
    } catch (err: any) {
      console.error('Failed to submit order:', err);
      setSubmitError(err?.message || 'Failed to submit order. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto select-none">
      {/* Logged-In Customer Header */}
      <CustomerHeader activeTab="list" requestCount={productsSelectedCount} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Breadcrumb & Header Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-poppins font-semibold text-gray-400 uppercase tracking-wider">
            <Link href="/" className="hover:text-gray-700 transition-colors">HOME</Link>
            <span>&gt;</span>
            <span className="text-gray-800">MY LIST</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1">
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                My List
              </h1>
              <p className="font-noto text-xs sm:text-sm text-gray-500 font-light max-w-xl leading-relaxed">
                Review the products you've selected before submitting your order to Kanna.
              </p>
            </div>

            {/* Selected Count Pill */}
            <div className="inline-flex items-center gap-2 bg-stone-100 px-4 py-2 rounded-full text-xs font-poppins font-medium text-gray-600 border border-stone-200/60 shrink-0">
              <span>{productsSelectedCount} Products Selected</span>
            </div>
          </div>
        </div>

        <hr className="border-gray-200/80" />

        {/* Error Notification Banner */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
            <Info className="w-4 h-4 text-red-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Minimum Order Amount Notice Banner (If below threshold) */}
        {!isMinimumSatisfied && items.length > 0 && (
          <div className="bg-amber-50 border border-amber-200/90 rounded-xl p-4 flex items-center justify-between gap-4 text-xs font-noto text-amber-900">
            <div className="flex items-center gap-3">
              <Info className="w-4 h-4 text-[#8C7318] shrink-0" />
              <span>
                <strong className="font-poppins font-semibold">Minimum Order Notice:</strong> Submissions require a total of at least <strong>₹{minimumRequestAmount.toLocaleString()}</strong>. Please add ₹{(minimumRequestAmount - estimatedTotal).toLocaleString()} more to proceed.
              </span>
            </div>
            <Link href="/products" className="font-poppins font-bold text-[#8C7318] hover:underline shrink-0">
              Add More Products →
            </Link>
          </div>
        )}

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
          
          {/* LEFT COLUMN: Selected Products List */}
          <div className="lg:col-span-7 space-y-4">
            {items.length === 0 ? (
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-12 text-center space-y-3">
                <Heart className="w-12 h-12 text-gray-300 mx-auto" />
                <p className="font-serif font-bold text-xl text-gray-800">No saved products yet</p>
                <p className="font-noto text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                  Explore products and tap the heart icon on any firework to save them here.
                </p>
                <Link
                  href="/products"
                  className="inline-block mt-3 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs px-6 py-3 rounded-lg font-semibold shadow-xs transition-colors"
                >
                  Browse Products →
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const itemTotal = item.price * item.quantity;
                const isEditing = editingItemId === item.id;

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200/90 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-2xs hover:shadow-xs transition-shadow relative group"
                  >
                    {/* Left Product Image & Title Info */}
                    <div className="flex items-center gap-4">
                      {/* Image Box */}
                      <div className="relative w-24 h-24 bg-stone-100 rounded-xl overflow-hidden shrink-0 border border-stone-200/60">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>

                      {/* Content */}
                      <div className="space-y-1">
                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          {item.category}
                        </span>
                        <h3 className="font-serif font-bold text-base sm:text-lg text-gray-900">
                          {item.name}
                        </h3>
                        <p className="font-noto text-xs text-gray-400 font-light">
                          ₹{item.price} / {item.unitLabel}
                        </p>

                        {/* Subtle Edit Action Link */}
                        <button
                          type="button"
                          onClick={() => setEditingItemId(isEditing ? null : item.id)}
                          className="inline-flex items-center gap-1 font-poppins text-[11px] font-semibold text-[#8C7318] hover:underline pt-0.5"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>{isEditing ? 'Done' : 'Edit Quantity'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Right Controls: Remove Trash, Quantity, Subtotal */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                      
                      {/* Quantity Control Box */}
                      <div className="bg-stone-100 border border-stone-200/80 rounded-lg px-3 py-1.5 flex items-center gap-3 text-xs font-poppins font-semibold">
                        <button
                          onClick={() => handleQuantityChange(item.id, -1)}
                          className="text-gray-500 hover:text-black p-0.5 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-gray-900 w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.id, 1)}
                          className="text-gray-500 hover:text-black p-0.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Item Subtotal Price */}
                      <div className="font-poppins font-bold text-base text-gray-900 min-w-[70px] text-right">
                        ₹{itemTotal.toLocaleString()}
                      </div>

                      {/* Remove Trash Button */}
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Remove product"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.75]" />
                      </button>

                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT COLUMN: Order Summary Dark Card */}
          <div className="lg:col-span-5">
            <div className="bg-black text-white rounded-3xl p-7 sm:p-8 space-y-6 shadow-xl sticky top-28">
              
              {/* Card Header */}
              <div className="space-y-1">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Order Summary
                </h2>
              </div>

              <hr className="border-gray-800" />

              {/* Breakdown Rows */}
              <div className="space-y-3.5 font-noto text-xs sm:text-sm text-gray-300">
                <div className="flex items-center justify-between">
                  <span>Products Selected</span>
                  <span className="font-poppins font-semibold text-white">{productsSelectedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total Items</span>
                  <span className="font-poppins font-semibold text-white">{totalUnitsCount}</span>
                </div>
              </div>

              <hr className="border-gray-800" />

              {/* Estimated Total */}
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-serif text-lg font-bold text-[#D4A338]">
                  Estimated Total
                </span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-[#D4A338]">
                  ₹{estimatedTotal.toLocaleString()}
                </span>
              </div>

              {/* Primary Submit Order Button */}
              <button
                onClick={handleSubmitRequest}
                disabled={!isMinimumSatisfied || items.length === 0 || isSubmitting}
                className={`w-full font-poppins font-bold text-xs tracking-wider uppercase py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
                  isMinimumSatisfied && items.length > 0
                    ? 'bg-[#F7D370] hover:bg-[#D4A338] text-black active:scale-[0.99]'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>{isSubmitting ? 'Submitting Order...' : 'SUBMIT ORDER'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Inner HOW IT WORKS Box */}
              <div className="bg-[#121212] border border-gray-800/80 rounded-2xl p-5 space-y-3.5 text-xs text-gray-300 font-noto">
                <div className="flex items-center gap-2 text-[#D4A338] font-poppins font-semibold text-[11px] uppercase tracking-wider">
                  <Info className="w-4 h-4 text-[#D4A338]" />
                  <span>HOW IT WORKS</span>
                </div>

                <div className="space-y-2 text-gray-300 text-xs font-light leading-relaxed">
                  <p>Review your selected items.</p>
                  <p>Submit your order list.</p>
                  <p>Kanna representatives will review and finalize availability.</p>
                </div>

                {/* Highlight Note */}
                <div className="bg-black/60 border border-gray-800 rounded-xl p-3 text-[11px] text-gray-400 font-light leading-relaxed">
                  No online payment is required. Kanna will contact you after receiving your order.
                </div>
              </div>

            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
