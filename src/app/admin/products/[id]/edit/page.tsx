'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { getProductByIdOrSlug, saveProduct, ProductItem } from '@/lib/products-store';
import { fetchProductByIdOrSlug, updateProduct, fetchCategories, createCategory } from '@/lib/products-service';
import { 
  Search, 
  Bell, 
  User, 
  UploadCloud, 
  Plus, 
  Trash2, 
  Star, 
  Youtube, 
  Instagram, 
  CheckCircle2, 
  ArrowLeft,
  AlertCircle,
  Package,
  RefreshCw
} from 'lucide-react';

export interface ProductImageItem {
  id: string;
  url: string;
  isPrimary: boolean;
  file?: File;
  sizeKb?: number;
}

export interface ProductData {
  id: string;
  name: string;
  sku: string;
  category: string;
  shortDescription: string;
  productDetails: string;
  price: string;
  stock: string;
  status: 'Active' | 'Inactive' | 'Out of Stock';
  youtubeUrl: string;
  instagramUrl: string;
  images: ProductImageItem[];
}

const MAX_PRODUCT_IMAGES = 2;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function AdminEditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = (params?.id as string) || '';

  // Data Loading & NotFound State
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);
  const [productNotFound, setProductNotFound] = useState(false);

  // File Input Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetIndex, setReplaceTargetIndex] = useState<number | null>(null);

  // Form Fields
  const [productName, setProductName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [productDetails, setProductDetails] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive' | 'Out of Stock'>('Active');
  
  // Media & Social URLs
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');

  // Images state
  const [images, setImages] = useState<ProductImageItem[]>([]);

  // Validation & feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [imageError, setImageError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Dynamic Categories from Supabase public.categories
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoriesList, setCategoriesList] = useState<string[]>([]);

  // Pre-fill Product Data & Categories from Supabase
  useEffect(() => {
    async function loadData() {
      setIsLoadingProduct(true);
      try {
        const [dbProd, dbCats] = await Promise.all([
          fetchProductByIdOrSlug(productId),
          fetchCategories(),
        ]);

        if (dbCats && dbCats.length > 0) {
          const names = dbCats.filter((c: any) => c.is_active !== false).map((c: any) => c.name);
          setCategoriesList(names);
        }

        if (dbProd) {
          setProductName(dbProd.name);
          setSku(`KPW-${dbProd.id.toUpperCase().slice(0, 8)}`);
          setCategory(dbProd.category);
          setShortDescription(dbProd.description);
          setProductDetails(dbProd.description);
          setPrice(String(dbProd.price));
          setStock(String(dbProd.stockQuantity || dbProd.stock || 20));
          setStatus(dbProd.stockStatus === 'Out of Stock' ? 'Out of Stock' : 'Active');
          setYoutubeUrl(dbProd.youtubeUrl || '');
          setInstagramUrl(dbProd.instagramUrl || '');
          
          const formattedImgs: ProductImageItem[] = (dbProd.images && dbProd.images.length > 0 ? dbProd.images : [dbProd.image]).slice(0, MAX_PRODUCT_IMAGES).map((url: string, i: number) => ({
            id: `img_${i}`,
            url,
            isPrimary: i === 0,
          }));
          setImages(formattedImgs);
        } else {
          setProductNotFound(true);
        }
      } catch (err) {
        setProductNotFound(true);
      } finally {
        setIsLoadingProduct(false);
      }
    }
    if (productId) {
      loadData();
    }
  }, [productId]);

  const handleAddCategory = async () => {
    setErrorMessage('');
    const rawInput = newCategoryName.trim();
    if (!rawInput) {
      setErrorMessage('Category name cannot be empty.');
      return;
    }

    const normalizedInput = rawInput.toLowerCase().replace(/\s+/g, ' ');
    const isDuplicate = categoriesList.some(
      (existing) => existing.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedInput
    );

    if (isDuplicate) {
      setErrorMessage(`Category '${rawInput}' already exists.`);
      return;
    }

    try {
      const createdCat = await createCategory({ name: rawInput });
      const freshCategories = await fetchCategories();
      const activeCatNames = freshCategories
        .filter((c: any) => c.is_active !== false)
        .map((c: any) => c.name);

      setCategoriesList(activeCatNames);
      setCategory(createdCat.name);
      setNewCategoryName('');
      setIsAddingCategory(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create category.');
    }
  };

  // Process selected file(s) for upload with ~100KB optimization
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const filesArray = Array.from(files);

    if (images.length + filesArray.length > MAX_PRODUCT_IMAGES) {
      setImageError('Maximum 2 images allowed per product.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const { optimizeProductImageFile } = await import('@/lib/image-optimizer');
      const newItems: ProductImageItem[] = [];

      for (let i = 0; i < filesArray.length; i++) {
        const file = filesArray[i];
        const result = await optimizeProductImageFile(file);
        newItems.push({
          id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          url: result.previewUrl,
          file: result.file,
          sizeKb: result.optimizedSizeKb,
          isPrimary: images.length === 0 && i === 0,
        });
      }

      setImages((prev) => {
        const updated = [...prev, ...newItems].slice(0, MAX_PRODUCT_IMAGES);
        if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
          updated[0].isPrimary = true;
        }
        return updated;
      });
    } catch (err: any) {
      setImageError(err.message || 'Image processing failed.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Trigger replacement for a specific image slot
  const handleTriggerReplace = (index: number) => {
    setReplaceTargetIndex(index);
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
      replaceInputRef.current.click();
    }
  };

  // Process image replacement
  const handleReplaceFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError('');
    const files = e.target.files;
    if (!files || files.length === 0 || replaceTargetIndex === null) return;

    const file = files[0];
    try {
      const { optimizeProductImageFile } = await import('@/lib/image-optimizer');
      const result = await optimizeProductImageFile(file);

      setImages((prev) => {
        const updated = [...prev];
        if (replaceTargetIndex >= 0 && replaceTargetIndex < updated.length) {
          updated[replaceTargetIndex] = {
            ...updated[replaceTargetIndex],
            url: result.previewUrl,
            file: result.file,
            sizeKb: result.optimizedSizeKb,
          };
        }
        return updated;
      });
    } catch (err: any) {
      setImageError(err.message || 'Image processing failed.');
    } finally {
      setReplaceTargetIndex(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleSetPrimaryImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        isPrimary: img.id === id,
      }))
    );
  };

  const handleRemoveImage = (id: string) => {
    setImageError('');
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0].isPrimary = true;
      }
      return filtered;
    });
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!productName.trim()) {
      setErrorMessage('Please enter a Product Name.');
      return;
    }
    const numPrice = Number(price);
    if (!price || isNaN(numPrice) || numPrice < 0) {
      setErrorMessage('Please enter a valid positive Product Price.');
      return;
    }

    const numStock = Number(stock);
    if (stock === '' || isNaN(numStock) || !Number.isInteger(numStock)) {
      setErrorMessage('Please enter a valid integer Stock Quantity.');
      return;
    }

    if (numStock < 0) {
      setErrorMessage('Stock Quantity cannot be negative.');
      return;
    }

    if (images.length > 2) {
      setErrorMessage('Maximum 2 images allowed per product.');
      return;
    }

    setIsSubmitting(true);

    try {
      const dbCats = await fetchCategories();
      const matchedCat = dbCats.find((c) => c.name.toLowerCase() === category.toLowerCase());
      const categoryId = matchedCat?.id;

      const newImageFiles = images.map((i) => i.file).filter(Boolean) as File[];
      const existingImageUrls = images.filter((i) => !i.file).map((i) => i.url);

      await updateProduct(productId, {
        name: productName,
        categoryId,
        description: shortDescription || productDetails,
        price: Number(price),
        stockQuantity: Number(stock),
        isActive: status !== 'Inactive',
        newImageFiles: newImageFiles.length > 0 ? newImageFiles : undefined,
        existingImageUrls,
      });

      setIsSubmitting(false);
      setSuccessMessage('Changes saved successfully!');
      setTimeout(() => {
        router.push('/admin/products');
      }, 600);
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err?.message || 'Failed to update product.');
    }
  };

  const primaryImageUrl = images.find((img) => img.isPrimary)?.url || '/assets/prod-flower-pots-big.jpg';

  if (isLoadingProduct) {
    return (
      <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto">
        <AdminSidebar activeTab="none" />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3 font-poppins text-xs text-gray-500">
            <Package className="w-8 h-8 text-[#8C7318] animate-bounce mx-auto" />
            <p className="font-semibold">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (productNotFound) {
    return (
      <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto">
        <AdminSidebar activeTab="none" />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-4 max-w-sm">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
            <h2 className="font-serif font-bold text-2xl text-gray-900">Product Not Found</h2>
            <p className="font-noto text-xs text-gray-500">The product you are trying to edit does not exist or was removed.</p>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-2 bg-[#8C7318] text-white font-poppins text-xs font-bold px-5 py-2.5 rounded-xl shadow-md"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Products List</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Shared Admin Sidebar Navigation */}
      <AdminSidebar activeTab="none" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-200/80 h-20 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full bg-stone-100 border border-stone-200/60 rounded-full pl-10 pr-4 py-2 text-xs font-noto text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318]"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-2.5" />
            </div>
          </div>

          <div className="flex items-center gap-4 text-gray-700">
            <Link 
              href="/admin/settings?tab=notifications" 
              className="relative p-2 hover:bg-stone-100 rounded-full transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4 stroke-[1.75]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
            </Link>

            <Link 
              href="/admin/settings?tab=account" 
              className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              title="Account"
            >
              <User className="w-4 h-4 stroke-[1.75]" />
            </Link>
          </div>
        </header>

        {/* Main Content Body */}
        <main className="p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto pb-24">
          
          {/* Top Breadcrumb & Page Header */}
          <div className="space-y-3">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-xs font-poppins font-medium text-gray-500 hover:text-black transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Products List</span>
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                    Edit Product
                  </h1>
                  <span className="bg-stone-200 text-gray-700 font-poppins text-xs font-bold px-3 py-1 rounded-full">
                    ID: {productId}
                  </span>
                </div>
                <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
                  Update details, pricing, inventory, and images for this item.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/admin/products"
                  className="bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3 px-5 rounded-xl transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  disabled={isSubmitting}
                  className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins font-bold text-xs py-3 px-6 rounded-xl shadow-md transition-colors"
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>

          {/* Validation Messages */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Main 2-Column Form Layout */}
          <form onSubmit={handleSaveChanges} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Product Information Cards */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Product Information Card */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs">
                <h2 className="font-serif text-2xl font-bold text-gray-900">
                  Product Information
                </h2>

                <div className="space-y-5">
                  {/* Row 1: Product Name & SKU */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                        PRODUCT NAME
                      </label>
                      <input
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 2: Category Dropdown & Add Category Action */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      CATEGORY
                    </label>

                    <div className="flex items-center gap-3">
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="flex-1 bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                      >
                        {categoriesList.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setIsAddingCategory(!isAddingCategory)}
                        className="bg-[#0B132B] hover:bg-black text-white font-poppins font-semibold text-xs px-4 py-3 rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Category</span>
                      </button>
                    </div>

                    {/* Inline Add Category Form */}
                    {isAddingCategory && (
                      <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 space-y-2 mt-2 animate-fadeIn">
                        <label className="font-poppins text-[10px] font-bold text-gray-700 uppercase tracking-wider block">
                          Add New Category
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Enter category name (e.g., Kids Special)..."
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingCategory(false);
                              setNewCategoryName('');
                            }}
                            className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-poppins text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddCategory}
                            className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold px-3.5 py-2 rounded-lg transition-colors shadow-2xs"
                          >
                            Add Category
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Row 3: Short Description */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      SHORT DESCRIPTION
                    </label>
                    <input
                      type="text"
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                    />
                  </div>

                  {/* Row 4: Product Details / Specifications */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      PRODUCT DETAILS
                    </label>
                    <textarea
                      value={productDetails}
                      onChange={(e) => setProductDetails(e.target.value)}
                      rows={5}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & Inventory Card */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs">
                <h2 className="font-serif text-2xl font-bold text-gray-900">
                  Pricing & Inventory
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {/* Price (Seasonally Editable) */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      PRODUCT PRICE (₹)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3 text-gray-400 font-noto text-sm">₹</span>
                      <input
                        type="number"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-stone-50/60 border border-stone-200 rounded-lg pl-8 pr-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Stock Quantity */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      STOCK QUANTITY
                    </label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                      required
                    />
                  </div>

                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                      STATUS
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* YouTube & Instagram Social Media Links Card */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs">
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl font-bold text-gray-900">
                    Product Video & Social Media Links
                  </h2>
                  <p className="font-noto text-xs text-gray-400 font-light">
                    Optional product-level video and social highlights shown on Customer Product Details.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* YouTube URL */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Youtube className="w-4 h-4 text-red-600" />
                      <span>YouTube URL</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                    />
                  </div>

                  {/* Instagram URL */}
                  <div className="space-y-1.5">
                    <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Instagram className="w-4 h-4 text-pink-600" />
                      <span>Instagram URL</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://instagram.com/p/..."
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      className="w-full bg-stone-50/60 border border-stone-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: 2-Image Upload & Customer Live Preview */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Product Image Gallery Card (Strict 2-Image Limit) */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 space-y-6 shadow-2xs">
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl font-bold text-gray-900">
                    Product Image
                  </h2>
                  <p className="font-noto text-xs text-gray-500 font-light">
                    Upload up to 2 product images (Auto-optimized to ~100 KB)
                  </p>
                </div>

                {/* Hidden Native File Inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleReplaceFileSelect}
                  className="hidden"
                />

                {/* Upload Dropzone */}
                <div
                  onClick={() => {
                    if (images.length < MAX_PRODUCT_IMAGES) {
                      fileInputRef.current?.click();
                    } else {
                      setImageError('Maximum 2 images allowed per product.');
                    }
                  }}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors space-y-3 ${
                    images.length >= MAX_PRODUCT_IMAGES
                      ? 'border-gray-200 bg-stone-100/70 cursor-not-allowed opacity-75'
                      : 'border-stone-200/90 cursor-pointer bg-stone-50/50 hover:bg-amber-50/30 hover:border-[#8C7318]/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-amber-100/60 text-[#8C7318] flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6 stroke-[1.75]" />
                  </div>

                  <div className="space-y-1">
                    <p className="font-poppins font-semibold text-xs text-gray-800">
                      {images.length >= MAX_PRODUCT_IMAGES
                        ? 'Maximum 2 images limit reached'
                        : 'Click to upload new image or drag & drop'}
                    </p>
                    <p className="font-noto text-[11px] text-gray-400">
                      JPG, PNG, or WEBP (Max 2 images, Target ~100 KB)
                    </p>
                  </div>
                </div>

                {/* Image Error / Validation Feedback */}
                {imageError && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2.5 rounded-xl text-[11px] font-poppins font-semibold flex items-center gap-1.5 animate-fadeIn">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>{imageError}</span>
                  </div>
                )}

                {/* 2-Image Grid System (Slots 1 to 2) */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-xs font-poppins font-semibold text-gray-700">
                    <span>Product Images ({images.length}/2)</span>
                    {images.length < MAX_PRODUCT_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[#8C7318] hover:underline flex items-center gap-1 text-[11px] font-bold"
                      >
                        <Plus className="w-3 h-3" />
                        Add Image
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[0, 1].map((slotIdx) => {
                      const img = images[slotIdx];

                      if (img) {
                        return (
                          <div
                            key={img.id}
                            className={`relative h-28 rounded-xl overflow-hidden border transition-all group ${
                              img.isPrimary ? 'border-2 border-[#8C7318] ring-2 ring-[#8C7318]/20' : 'border-gray-200'
                            }`}
                          >
                            <Image src={img.url} alt={`Product slot ${slotIdx + 1}`} fill className="object-cover" />

                            {/* Primary Badge or Set Primary Action */}
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryImage(img.id)}
                              className={`absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md text-[10px] font-poppins font-bold flex items-center gap-1 shadow-xs ${
                                img.isPrimary ? 'bg-[#8C7318] text-white' : 'bg-black/70 text-white opacity-80 hover:opacity-100'
                              }`}
                            >
                              <Star className="w-3 h-3 fill-current" />
                              <span>{img.isPrimary ? 'Primary' : 'Set Main'}</span>
                            </button>

                            {/* Action Bar (Replace & Remove) */}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleTriggerReplace(slotIdx)}
                                className="bg-white/90 hover:bg-white text-gray-900 font-poppins text-[10px] font-bold px-2 py-1 rounded-md shadow-xs flex items-center gap-1"
                                title="Replace image"
                              >
                                <RefreshCw className="w-3 h-3 text-[#8C7318]" />
                                <span>Replace</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleRemoveImage(img.id)}
                                className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md shadow-xs"
                                title="Remove image"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      {/* Empty Image Slot */}
                      return (
                        <div
                          key={`empty_slot_${slotIdx}`}
                          onClick={() => fileInputRef.current?.click()}
                          className="h-28 rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/70 hover:bg-amber-50/30 hover:border-[#8C7318]/50 transition-colors flex flex-col items-center justify-center p-2 cursor-pointer text-center space-y-1"
                        >
                          <div className="w-7 h-7 rounded-full bg-stone-100 text-gray-400 flex items-center justify-center">
                            <Plus className="w-4 h-4" />
                          </div>
                          <span className="font-poppins text-[10px] font-semibold text-gray-500">
                            Image {slotIdx + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CUSTOMER PREVIEW Card */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                <h3 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                  CUSTOMER PREVIEW
                </h3>

                {/* Live Card Preview Box */}
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs space-y-3">
                  {/* Thumbnail Image */}
                  <div className="relative h-44 bg-stone-100 w-full overflow-hidden">
                    <Image
                      src={primaryImageUrl}
                      alt="Customer Preview"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-black/80 text-white font-poppins text-[10px] font-bold px-2 py-0.5 rounded-md">
                      Standard
                    </div>
                  </div>

                  {/* Text Details */}
                  <div className="p-4 pt-1 space-y-2">
                    <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider block">
                      {category || 'Category'}
                    </span>
                    <h4 className="font-serif font-bold text-lg text-gray-900 line-clamp-1">
                      {productName || 'Product Title'}
                    </h4>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-poppins font-bold text-base text-gray-900">
                        ₹{price ? Number(price).toLocaleString() : '0.00'}
                      </span>
                      <span className="bg-emerald-50 text-emerald-700 font-poppins font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                        {status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Action Save Changes Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins font-bold text-xs uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Saving Changes...' : 'Save Changes'}</span>
              </button>

            </div>

          </form>

        </main>

      </div>

    </div>
  );
}
