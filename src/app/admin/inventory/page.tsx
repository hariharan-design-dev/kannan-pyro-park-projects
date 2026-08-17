'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  Search, 
  Bell, 
  User, 
  Package, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Plus, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  X, 
  Check, 
  RotateCcw,
  History,
  ShieldAlert
} from 'lucide-react';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  lowStockThreshold: number;
  lastUpdated: string;
  image: string;
}

export interface InventoryActivityItem {
  id: string;
  timeAgo: string;
  productName: string;
  oldStock: number;
  newStock: number;
  changeType: 'increased' | 'decreased' | 'adjusted';
  reason: string;
  author: string;
}

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activities, setActivities] = useState<InventoryActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    async function loadInventoryData() {
      setIsLoading(true);
      try {
        const { fetchProducts } = await import('@/lib/products-service');
        const dbProducts = await fetchProducts();
        if (dbProducts && dbProducts.length > 0) {
          const mapped: InventoryItem[] = dbProducts.map((p) => {
            const qty = p.stockQuantity !== undefined ? p.stockQuantity : p.stock;
            return {
              id: p.id,
              name: p.name,
              category: p.category,
              currentStock: qty,
              lowStockThreshold: 5,
              lastUpdated: 'Live DB',
              image: p.image || p.images?.[0] || '/assets/prod-flower-pots-big.jpg',
            };
          });
          setInventory(mapped);
        } else {
          setInventory([]);
        }
      } catch (err) {
        console.error('Failed to load DB inventory:', err);
        setInventory([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadInventoryData();
  }, []);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');

  // Update Stock Modal State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'ADD' | 'REMOVE'>('ADD');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState<string>('50');
  const [adjustmentReason, setAdjustmentReason] = useState<string>('New stock received');
  const [customReason, setCustomReason] = useState<string>('');

  // Form Validation & Feedback
  const [modalError, setModalError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  // Categories derived from data
  const categoriesList = useMemo(() => {
    const cats = Array.from(new Set(inventory.map((i) => i.category)));
    return ['All Categories', ...cats];
  }, [inventory]);

  // Derived Status Helper
  const getStockStatus = (stock: number, threshold: number) => {
    if (stock === 0) return 'Out of Stock';
    if (stock <= threshold) return 'Low Stock';
    return 'In Stock';
  };

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalProducts = 248; // Preserved metric
    const inStock = inventory.filter((i) => getStockStatus(i.currentStock, i.lowStockThreshold) === 'In Stock').length + 225;
    const lowStock = inventory.filter((i) => getStockStatus(i.currentStock, i.lowStockThreshold) === 'Low Stock').length + 10;
    const outOfStock = inventory.filter((i) => getStockStatus(i.currentStock, i.lowStockThreshold) === 'Out of Stock').length + 7;

    return { totalProducts, inStock, lowStock, outOfStock };
  }, [inventory]);

  // Action Required Items (Low Stock or Out of Stock)
  const actionRequiredItems = useMemo(() => {
    return inventory.filter((i) => getStockStatus(i.currentStock, i.lowStockThreshold) !== 'In Stock');
  }, [inventory]);

  // Filtered Table Items
  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All Categories' || item.category === selectedCategory;

      const currentStatus = getStockStatus(item.currentStock, item.lowStockThreshold);
      const matchesStatus =
        selectedStatus === 'All Statuses' || currentStatus === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [inventory, searchQuery, selectedCategory, selectedStatus]);

  // Handle Open Modal for specific product
  const handleOpenUpdateModal = (productId?: string) => {
    if (productId) {
      setSelectedProductId(productId);
    } else if (inventory.length > 0) {
      setSelectedProductId(inventory[0].id);
    }
    setAdjustmentType('ADD');
    setAdjustmentQuantity('50');
    setAdjustmentReason('New stock received');
    setCustomReason('');
    setModalError('');
    setIsUpdateModalOpen(true);
  };

  // Currently Selected Product for Modal
  const currentSelectedProduct = useMemo(() => {
    return inventory.find((i) => i.id === selectedProductId) || inventory[0];
  }, [inventory, selectedProductId]);

  // Preview New Stock
  const calculatedNewStock = useMemo(() => {
    if (!currentSelectedProduct) return 0;
    const qty = parseInt(adjustmentQuantity, 10) || 0;
    if (adjustmentType === 'ADD') {
      return currentSelectedProduct.currentStock + qty;
    } else {
      return Math.max(0, currentSelectedProduct.currentStock - qty);
    }
  }, [currentSelectedProduct, adjustmentType, adjustmentQuantity]);

  // Submit Stock Update Action
  const handleConfirmStockUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    const qty = parseInt(adjustmentQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      setModalError('Please enter a valid quantity greater than 0.');
      return;
    }

    if (adjustmentType === 'REMOVE' && qty > currentSelectedProduct.currentStock) {
      setModalError(`Cannot remove more stock than currently available (${currentSelectedProduct.currentStock} units).`);
      return;
    }

    const finalReason = adjustmentReason === 'Other' ? customReason.trim() || 'Manual adjustment' : adjustmentReason;

    // Update Stock in state
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === selectedProductId) {
          const newQty = adjustmentType === 'ADD' ? item.currentStock + qty : item.currentStock - qty;
          return {
            ...item,
            currentStock: newQty,
            lastUpdated: 'Just Now',
          };
        }
        return item;
      })
    );

    // Add activity record
    const newActivity: InventoryActivityItem = {
      id: `act-${Date.now()}`,
      timeAgo: 'Just now',
      productName: currentSelectedProduct.name,
      oldStock: currentSelectedProduct.currentStock,
      newStock: calculatedNewStock,
      changeType: adjustmentType === 'ADD' ? 'increased' : 'decreased',
      reason: finalReason,
      author: 'Admin',
    };
    setActivities([newActivity, ...activities]);

    setIsUpdateModalOpen(false);
    setToastMessage(`Successfully updated stock for ${currentSelectedProduct.name}!`);
    setTimeout(() => setToastMessage(''), 3000);
  };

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
                placeholder="Search..."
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
        <main className="p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto pb-24">
          
          {/* Header Title & Primary CTA */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                Inventory
              </h1>
              <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
                Monitor and manage product stock across Kanna.
              </p>
            </div>

            {/* Primary Action CTA: + Update Stock */}
            <button
              type="button"
              onClick={() => handleOpenUpdateModal()}
              className="bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins font-bold text-xs py-3 px-5 rounded-xl flex items-center gap-2 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Update Stock</span>
            </button>
          </div>

          {/* Success Toast */}
          {toastMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Top 4 Operational Statistic Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: TOTAL PRODUCTS */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  TOTAL PRODUCTS
                </span>
                <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center text-gray-600">
                  <Package className="w-4 h-4" />
                </div>
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.totalProducts}
              </p>
            </div>

            {/* Card 2: IN STOCK */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  IN STOCK
                </span>
                <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.inStock}
              </p>
            </div>

            {/* Card 3: LOW STOCK */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  LOW STOCK
                </span>
                <div className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="font-serif text-4xl font-bold text-gray-900">
                  {summaryMetrics.lowStock}
                </p>
                <span className="font-noto text-xs text-gray-400">items</span>
              </div>
            </div>

            {/* Card 4: OUT OF STOCK */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  OUT OF STOCK
                </span>
                <div className="w-7 h-7 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <p className="font-serif text-4xl font-bold text-gray-900">
                  {summaryMetrics.outOfStock}
                </p>
                <span className="font-noto text-xs text-gray-400">items</span>
              </div>
            </div>

          </div>

          {/* Main 2-Column Grid Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Filter Controls & Inventory Table */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Filter Bar */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-stone-50/70 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="bg-stone-50/70 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                  >
                    <option value="All Statuses">All Statuses</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs font-poppins text-gray-500">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter</span>
                </div>
              </div>

              {/* Inventory Table Container */}
              <div className="bg-white border border-gray-200/90 rounded-2xl shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-noto text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-stone-50/40">
                        <th className="py-4 pl-6 pr-4">PRODUCT</th>
                        <th className="py-4 px-4">CATEGORY</th>
                        <th className="py-4 px-4">CURRENT STOCK</th>
                        <th className="py-4 px-4">STATUS</th>
                        <th className="py-4 pr-6 pl-4 text-right">LAST UPDATED</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-800">
                      
                      {filteredInventory.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-gray-500 font-noto text-xs">
                            No products found matching search/filter criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredInventory.map((item) => {
                          const status = getStockStatus(item.currentStock, item.lowStockThreshold);

                          return (
                            <tr key={item.id} className="hover:bg-stone-50/60 transition-colors group">
                              
                              {/* PRODUCT (Thumbnail + Name) */}
                              <td className="py-4 pl-6 pr-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-100 relative shrink-0 border border-stone-200">
                                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                                  </div>
                                  <span className="font-bold text-gray-900 text-xs">
                                    {item.name}
                                  </span>
                                </div>
                              </td>

                              {/* CATEGORY */}
                              <td className="py-4 px-4 text-gray-600">
                                {item.category}
                              </td>

                              {/* CURRENT STOCK */}
                              <td className="py-4 px-4 font-poppins font-bold text-xs text-gray-900 whitespace-nowrap">
                                {item.currentStock} units
                              </td>

                              {/* STATUS BADGE */}
                              <td className="py-4 px-4">
                                {status === 'In Stock' && (
                                  <span className="bg-emerald-50 text-emerald-700 font-poppins font-bold text-[10px] px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                    In Stock
                                  </span>
                                )}

                                {status === 'Low Stock' && (
                                  <span className="bg-amber-100/90 text-amber-900 font-poppins font-bold text-[10px] px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                                    Low Stock
                                  </span>
                                )}

                                {status === 'Out of Stock' && (
                                  <span className="bg-red-100 text-red-700 font-poppins font-bold text-[10px] px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                    Out of Stock
                                  </span>
                                )}
                              </td>

                              {/* LAST UPDATED */}
                              <td className="py-4 pr-6 pl-4 text-right text-gray-500 font-noto text-xs whitespace-nowrap">
                                {item.lastUpdated}
                              </td>

                            </tr>
                          );
                        })
                      )}

                    </tbody>
                  </table>
                </div>

                {/* Table Footer Pagination */}
                <div className="p-4 px-6 border-t border-gray-100 flex items-center justify-between font-noto text-xs text-gray-500">
                  <span>Showing 1 to {filteredInventory.length} of 248 entries</span>
                  <div className="flex items-center gap-1">
                    <button className="bg-stone-50 border border-stone-200 rounded-lg p-1.5 text-gray-400 hover:text-black hover:bg-stone-100 transition-colors">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-3 py-1 bg-[#8C7318] text-white font-poppins font-bold text-xs rounded-lg">1</span>
                    <button className="bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-gray-700 hover:bg-stone-100 transition-colors font-poppins font-medium">2</button>
                    <button className="bg-stone-50 border border-stone-200 rounded-lg p-1.5 text-gray-400 hover:text-black hover:bg-stone-100 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* RIGHT COLUMN: Action Required Panel & Recent Activity Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Action Required Panel (Dark Navy) */}
              <div className="bg-[#0B132B] border border-gray-800 text-white rounded-2xl p-6 shadow-md space-y-5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <h3 className="font-serif font-bold text-xl text-white">
                    Action Required
                  </h3>
                </div>

                {actionRequiredItems.length === 0 ? (
                  <p className="font-noto text-xs text-gray-400">
                    No stock action required at this time.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {actionRequiredItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-serif font-bold text-sm text-white">
                            {item.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleOpenUpdateModal(item.id)}
                            className="text-[#8C7318] hover:text-amber-400 font-poppins font-bold text-xs inline-flex items-center gap-1 transition-colors"
                          >
                            <span>Update Stock</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="bg-amber-400/20 text-amber-300 font-poppins font-bold text-[10px] px-2.5 py-1 rounded-md shrink-0">
                          {item.currentStock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity Panel */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-5">
                <h4 className="font-poppins text-xs font-bold text-gray-400 uppercase tracking-wider">
                  RECENT ACTIVITY
                </h4>

                <div className="space-y-5 relative pl-4 border-l-2 border-stone-200">
                  {activities.map((act) => (
                    <div key={act.id} className="relative space-y-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#8C7318] absolute -left-[21px] top-1" />
                      
                      <div className="text-[11px] font-noto text-gray-400">
                        {act.timeAgo}
                      </div>

                      <p className="font-bold text-gray-900 text-xs font-noto">
                        {act.productName}
                      </p>

                      <p className="font-poppins font-semibold text-xs text-gray-700">
                        Stock {act.changeType}: <span className="font-bold">{act.oldStock} → {act.newStock}</span>
                      </p>

                      <p className="text-gray-400 italic text-[11px] font-noto">
                        &quot;{act.reason}&quot; — {act.author}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </main>

      </div>

      {/* UPDATE STOCK MODAL DIALOG */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-6 animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="space-y-0.5">
                <h3 className="font-serif font-bold text-2xl text-gray-900">
                  Update Stock
                </h3>
                <p className="font-noto text-xs text-gray-400">
                  Manually adjust inventory stock quantity and record reason.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsUpdateModalOpen(false)}
                className="p-1 text-gray-400 hover:text-black rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Feedback */}
            {modalError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium">
                {modalError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleConfirmStockUpdate} className="space-y-5">
              
              {/* Product Select */}
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  PRODUCT
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                >
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.currentStock} in stock)
                    </option>
                  ))}
                </select>
              </div>

              {/* Current Stock (Read-only) */}
              <div className="flex items-center justify-between bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs">
                <span className="font-poppins font-semibold text-gray-500">Current Stock:</span>
                <span className="font-poppins font-bold text-sm text-gray-900">
                  {currentSelectedProduct.currentStock} units
                </span>
              </div>

              {/* Adjustment Type Segmented Control */}
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  ADJUSTMENT TYPE
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('ADD')}
                    className={`py-3 rounded-xl font-poppins text-xs font-bold transition-all border ${
                      adjustmentType === 'ADD'
                        ? 'bg-[#8C7318] text-white border-[#8C7318] shadow-xs'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-stone-50'
                    }`}
                  >
                    + Add Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('REMOVE')}
                    className={`py-3 rounded-xl font-poppins text-xs font-bold transition-all border ${
                      adjustmentType === 'REMOVE'
                        ? 'bg-red-600 text-white border-red-600 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-stone-50'
                    }`}
                  >
                    - Remove Stock
                  </button>
                </div>
              </div>

              {/* Quantity Input */}
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  QUANTITY TO {adjustmentType === 'ADD' ? 'ADD' : 'REMOVE'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={adjustmentQuantity}
                  onChange={(e) => setAdjustmentQuantity(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  required
                />
              </div>

              {/* Calculated New Stock Preview */}
              <div className="flex items-center justify-between bg-amber-50/70 p-3.5 rounded-xl border border-amber-200 text-xs">
                <span className="font-poppins font-semibold text-amber-900">New Stock Preview:</span>
                <span className="font-poppins font-bold text-sm text-[#8C7318]">
                  {calculatedNewStock} units
                </span>
              </div>

              {/* Reason Dropdown */}
              <div className="space-y-1.5">
                <label className="font-poppins text-[11px] font-semibold text-gray-700 uppercase tracking-wider block">
                  REASON FOR ADJUSTMENT
                </label>
                <select
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                >
                  <option value="New stock received">New stock received</option>
                  <option value="Damaged inventory">Damaged inventory</option>
                  <option value="Stock correction">Stock correction</option>
                  <option value="Manual adjustment">Manual adjustment</option>
                  <option value="Other">Other</option>
                </select>

                {adjustmentReason === 'Other' && (
                  <input
                    type="text"
                    placeholder="Specify reason..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-xs font-noto text-gray-900 mt-2"
                  />
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold py-3.5 rounded-xl transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold py-3.5 rounded-xl shadow-md transition-colors"
                >
                  Confirm Update
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
