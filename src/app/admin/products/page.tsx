'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { BulkImportModal } from '@/components/admin/bulk-import-modal';
import { 
  Search, 
  Bell, 
  User, 
  Plus, 
  Edit3, 
  Heart, 
  RotateCcw, 
  Package, 
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet
} from 'lucide-react';

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  categoryTag: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  badge?: string;
  badgeType?: 'bestseller' | 'valuepack';
  status?: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

import { ProductItem } from '@/lib/products-store';
import { fetchProducts, deleteProduct, fetchCategories, publishProduct } from '@/lib/products-service';

const ABS_MIN_PRICE = 0;
const ABS_MAX_PRICE = 100000;
const ITEMS_PER_PAGE = 8;

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  async function loadData() {
    setIsLoadingData(true);
    try {
      const dbProducts = await fetchProducts();
      setProducts(dbProducts || []);
    } catch (err) {
      console.error('Failed to load admin products:', err);
      setProducts([]);
    } finally {
      setIsLoadingData(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleTogglePublish = async (p: ProductItem) => {
    try {
      await publishProduct(p.id, !p.isPublished);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update publication status.');
    }
  };

  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [selectedSidebarCategories, setSelectedSidebarCategories] = useState<string[]>(['All Categories']);
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [minPrice, setMinPrice] = useState(ABS_MIN_PRICE);
  const [maxPrice, setMaxPrice] = useState(ABS_MAX_PRICE);
  const [currentPage, setCurrentPage] = useState(1);

  // Dynamic Categories from Dataset
  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(products.map((p) => p.category)));
    return cats.sort();
  }, [products]);

  const categoryPills = useMemo(() => {
    return ['All Products', ...availableCategories];
  }, [availableCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Reset pagination to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedSidebarCategories, selectedStatus, minPrice, maxPrice]);

  // Multi-Filter Pipeline (AND-based)
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search Query (Name, Category, Category Tag, Product ID, Description)
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === '' ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.categoryTag.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);

      // 2. Category Pill Filter
      const matchesPill =
        selectedCategory === 'All Products' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

      // 3. Category Sidebar Checkbox Filter
      const matchesSidebarCategory =
        selectedSidebarCategories.includes('All Categories') ||
        selectedSidebarCategories.includes(p.category);

      // 4. Computed Status Filter
      const computedStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' =
        p.stock === 0
          ? 'Out of Stock'
          : p.stock <= 10
          ? 'Low Stock'
          : 'In Stock';
      const matchesStatus =
        selectedStatus === 'All Statuses' || computedStatus === selectedStatus;

      // 5. Numeric Price Range Filter
      const numericPrice = Number(p.price);
      const matchesPrice = numericPrice >= minPrice && numericPrice <= maxPrice;

      return matchesSearch && matchesPill && matchesSidebarCategory && matchesStatus && matchesPrice;
    });
  }, [products, searchQuery, selectedCategory, selectedSidebarCategories, selectedStatus, minPrice, maxPrice]);

  // Pagination Calculations
  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;
  
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  // Clear All Filters
  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Products');
    setSelectedSidebarCategories(['All Categories']);
    setSelectedStatus('All Statuses');
    setMinPrice(ABS_MIN_PRICE);
    setMaxPrice(ABS_MAX_PRICE);
    setCurrentPage(1);
  };

  const toggleSidebarCategory = (cat: string) => {
    if (cat === 'All Categories') {
      setSelectedSidebarCategories(['All Categories']);
      return;
    }

    let updated = selectedSidebarCategories.filter((c) => c !== 'All Categories');
    if (updated.includes(cat)) {
      updated = updated.filter((c) => c !== cat);
    } else {
      updated.push(cat);
    }

    if (updated.length === 0) {
      updated = ['All Categories'];
    }
    setSelectedSidebarCategories(updated);
  };

  const isFilterActive =
    searchQuery !== '' ||
    selectedCategory !== 'All Products' ||
    !selectedSidebarCategories.includes('All Categories') ||
    selectedStatus !== 'All Statuses' ||
    minPrice !== ABS_MIN_PRICE ||
    maxPrice !== ABS_MAX_PRICE;

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Shared Admin Sidebar Navigation (Inventory active) */}
      <AdminSidebar activeTab="inventory" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-200/80 h-20 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
        <main className="p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto relative pb-28">
          
          {/* Header Title Section */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="font-poppins text-xs font-semibold text-[#8C7318] uppercase tracking-widest block">
                KANNA COLLECTION
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                Explore Our Fireworks
              </h1>
              <p className="font-noto text-xs sm:text-sm text-gray-500 font-light max-w-2xl leading-relaxed">
                Discover premium fireworks across categories, styles and celebration needs. Handcrafted safely in Sivakasi.
              </p>
            </div>

            {/* Total Products Count Badge & Action Toolbar */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 bg-stone-100 border border-stone-200/80 px-3.5 py-2.5 rounded-xl text-xs font-poppins font-medium text-gray-600">
                <Package className="w-4 h-4 text-gray-500" />
                <span>
                  {isFilterActive
                    ? `Showing ${totalItems} of ${products.length} Products`
                    : `Showing ${startItem}–${endItem} of ${products.length} Products`}
                </span>
              </div>

              {/* Bulk Import Action Button */}
              <button
                type="button"
                onClick={() => setIsBulkImportOpen(true)}
                className="bg-white border border-stone-300 hover:bg-stone-50 text-gray-700 font-poppins font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#8C7318]" />
                <span>Bulk Import</span>
              </button>

              {/* Add Product Button */}
              <Link
                href="/admin/products/new"
                className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </Link>
            </div>
          </div>

          {/* Search Input Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search products, categories, product code, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200/90 rounded-2xl px-5 py-3.5 pl-12 text-sm font-noto text-gray-900 placeholder:text-gray-400 shadow-2xs focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-4.5 top-4" />
          </div>

          {/* Horizontal Category Filter Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {categoryPills.map((pill) => {
              const isActive = selectedCategory === pill;
              return (
                <button
                  key={pill}
                  onClick={() => setSelectedCategory(pill)}
                  className={`px-5 py-2.5 rounded-full font-poppins text-xs transition-all shrink-0 ${
                    isActive
                      ? 'bg-[#786114] text-white font-semibold shadow-2xs'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-stone-50 font-medium'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>

          {/* Main 2-Column Product Catalogue Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
            
            {/* LEFT COLUMN: Sidebar Filters */}
            <div className="lg:col-span-3 space-y-6 bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs">
              
              {/* Categories Checkboxes */}
              <div className="space-y-3">
                <h3 className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  CATEGORIES
                </h3>
                <div className="space-y-2.5 font-noto text-xs text-gray-700">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedSidebarCategories.includes('All Categories')}
                      onChange={() => toggleSidebarCategory('All Categories')}
                      className="rounded text-[#8C7318] focus:ring-[#8C7318]"
                    />
                    <span className="font-semibold text-gray-900">All Categories</span>
                  </label>

                  {availableCategories.map((cat) => (
                    <label key={cat} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedSidebarCategories.includes(cat)}
                        onChange={() => toggleSidebarCategory(cat)}
                        className="rounded text-[#8C7318] focus:ring-[#8C7318]"
                      />
                      <span>{cat} ({categoryCounts[cat] || 0})</span>
                    </label>
                  ))}
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Status Filter Dropdown */}
              <div className="space-y-2">
                <h3 className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  AVAILABILITY / STATUS
                </h3>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-stone-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318]"
                >
                  <option value="All Statuses">All Statuses</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock (≤10)</option>
                  <option value="Out of Stock">Out of Stock (0)</option>
                </select>
              </div>

              <hr className="border-gray-100" />

              {/* Interactive Price Range Filter */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    PRICE RANGE
                  </h3>
                  <span className="font-poppins text-[11px] font-semibold text-[#8C7318]">
                    ₹{minPrice} - ₹{maxPrice}
                  </span>
                </div>

                {/* Dual Slider Control */}
                <div className="relative py-2.5 select-none h-7 flex items-center">
                  <div className="w-full h-1.5 bg-stone-200 rounded-full relative">
                    <div
                      className="absolute h-full bg-[#786912] rounded-full"
                      style={{
                        left: `${Math.max(0, Math.min(100, ((minPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}%`,
                        right: `${Math.max(0, Math.min(100, 100 - ((maxPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}%`,
                      }}
                    />
                  </div>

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

                  <div
                    className="w-4 h-4 bg-white border-2 border-[#786912] rounded-full absolute top-1/2 -translate-y-1/2 shadow-xs pointer-events-none z-10"
                    style={{
                      left: `calc(${Math.max(0, Math.min(100, ((minPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}% - 8px)`,
                    }}
                  />

                  <div
                    className="w-4 h-4 bg-white border-2 border-[#786912] rounded-full absolute top-1/2 -translate-y-1/2 shadow-xs pointer-events-none z-10"
                    style={{
                      left: `calc(${Math.max(0, Math.min(100, ((maxPrice - ABS_MIN_PRICE) / (ABS_MAX_PRICE - ABS_MIN_PRICE)) * 100))}% - 8px)`,
                    }}
                  />
                </div>

                {/* Min / Max Inputs */}
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-noto text-gray-800 flex items-center gap-1">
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
                      className="w-full focus:outline-none font-semibold text-gray-800"
                    />
                  </div>
                  <span className="text-gray-400 text-xs">-</span>
                  <div className="flex-1 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-noto text-gray-800 flex items-center gap-1">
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
                      className="w-full focus:outline-none font-semibold text-gray-800"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Clear All Filters Button */}
              <button
                onClick={handleClearFilters}
                className="w-full bg-white border border-gray-300 hover:bg-stone-50 text-gray-700 font-poppins text-xs font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                <span>Clear All Filters</span>
              </button>

            </div>

            {/* RIGHT COLUMN: Product Cards Grid & Pagination */}
            <div className="lg:col-span-9 space-y-8">
              {filteredProducts.length === 0 ? (
                <div className="bg-white border border-gray-200/90 rounded-2xl p-12 text-center space-y-4 shadow-2xs">
                  <Package className="w-12 h-12 text-stone-300 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-xl text-gray-900">No Products Found</h3>
                    <p className="font-noto text-xs text-gray-500 max-w-sm mx-auto">
                      No products match your search or filter parameters. Try adjusting your search or clearing filters.
                    </p>
                  </div>
                  <button
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-2 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs px-5 py-2.5 rounded-xl font-bold transition-colors shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {paginatedProducts.map((p) => {
                      const calculatedStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' =
                        p.stock === 0
                          ? 'Out of Stock'
                          : p.stock <= 10
                          ? 'Low Stock'
                          : 'In Stock';

                      return (
                        <div
                          key={p.id}
                          className="bg-white border border-gray-200/90 rounded-2xl overflow-hidden shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between group"
                        >
                          {/* Top Image Area */}
                          <div className="relative w-full h-44 bg-stone-100 overflow-hidden border-b border-stone-100">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* Top Left Publication State Badge */}
                            <div className="absolute top-2.5 left-2.5 z-10">
                              {p.isPublished ? (
                                <span className="bg-emerald-600 text-white font-poppins font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                                  PUBLISHED
                                </span>
                              ) : (
                                <span className="bg-amber-500 text-white font-poppins font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                                  DRAFT / UNPUBLISHED
                                </span>
                              )}
                            </div>

                            {/* Top Right Stock Status Badge */}
                            <div className="absolute top-2.5 right-2.5 z-10">
                              <span
                                className={`font-poppins font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs ${
                                  calculatedStatus === 'In Stock'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : calculatedStatus === 'Low Stock'
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {calculatedStatus}
                              </span>
                            </div>
                          </div>

                          {/* Card Info Content */}
                          <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-poppins text-[10px] font-bold text-[#8C7318] uppercase tracking-wider block">
                                  {p.categoryTag}
                                </span>
                                <span className="text-[10px] font-mono text-gray-400">
                                  ID: {p.id.slice(0, 8)}
                                </span>
                              </div>
                              <h4 className="font-serif font-bold text-base text-gray-900 line-clamp-1">
                                {p.name}
                              </h4>
                              <p className="font-noto text-[11px] text-gray-500 font-light line-clamp-2 leading-snug">
                                {p.description}
                              </p>
                            </div>

                            {/* Bottom Row: Price, Edit, and Publish Toggle Actions */}
                            <div className="pt-3 space-y-2 border-t border-gray-100">
                              <div className="flex items-center justify-between">
                                <span className="font-poppins font-bold text-sm text-gray-900">
                                  ₹{p.price}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => router.push(`/admin/products/${p.id}/edit`)}
                                  className="bg-stone-100 hover:bg-stone-200 text-stone-800 font-poppins font-semibold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors"
                                >
                                  <span>Edit</span>
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Confirm & Publish / Unpublish Button */}
                              {p.isPublished ? (
                                <button
                                  type="button"
                                  onClick={() => handleTogglePublish(p)}
                                  className="w-full bg-stone-200 hover:bg-stone-300 text-stone-700 font-poppins font-semibold text-[11px] py-1.5 rounded-lg transition-colors"
                                >
                                  Unpublish (Hide from Catalogue)
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleTogglePublish(p)}
                                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-poppins font-bold text-[11px] py-1.5 rounded-lg transition-all shadow-2xs active:scale-95 flex items-center justify-center gap-1"
                                >
                                  <span>CONFIRM & PUBLISH</span>
                                </button>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-4 font-poppins text-xs font-semibold">
                      <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <span>
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

          </div>

        </main>

        {/* Bottom Right Floating CTA Button: Add product */}
        <Link
          href="/admin/products/new"
          className="fixed bottom-8 right-8 z-40 bg-[#0B132B] hover:bg-black text-white font-poppins font-semibold text-xs py-3.5 px-6 rounded-xl shadow-xl flex items-center gap-2 transition-transform active:scale-95"
        >
          <span>Add product</span>
        </Link>
      </div>

      {/* Bulk Import Modal Component */}
      <BulkImportModal
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        onImportComplete={async () => {
          await loadData();
        }}
      />
    </div>
  );
}
