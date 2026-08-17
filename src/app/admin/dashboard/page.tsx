'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  Search, 
  Bell, 
  User, 
  ClipboardList, 
  Hourglass, 
  Package, 
  AlertTriangle, 
  ArrowRight,
  ChevronDown,
  Info
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [timeFilter, setTimeFilter] = useState('30 Days');
  const [dbOrders, setDbOrders] = useState<any[]>([]);
  const [productsCount, setProductsCount] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);

  React.useEffect(() => {
    async function loadStats() {
      try {
        const { fetchAdminOrders } = await import('@/lib/requests-service');
        const orders = await fetchAdminOrders();
        setDbOrders(orders || []);

        const { fetchProducts } = await import('@/lib/products-service');
        const prods = await fetchProducts();
        if (prods) {
          setProductsCount(prods.length);
          const lowStock = prods.filter((p) => (p.stockQuantity !== undefined ? p.stockQuantity : p.stock) <= 5);
          setLowStockProducts(lowStock);
        } else {
          setProductsCount(0);
          setLowStockProducts([]);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard stats:', err);
      }
    }
    loadStats();
  }, []);

  const totalOrders = dbOrders.length;
  const pendingOrders = dbOrders.filter((o) => {
    const s = (o.status || '').toUpperCase();
    return s === 'SUBMITTED' || s === 'NEW' || s === 'REVIEW' || s === 'UNDER_REVIEW';
  }).length;

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Left Sidebar Navigation */}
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

        {/* Dashboard Main Content Body */}
        <main className="p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto">
          
          {/* Header Title */}
          <div className="space-y-1">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              Dashboard
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              Welcome back. Here's what's happening with Kanna today.
            </p>
          </div>

          {/* Top 4 Operational Summary Statistic Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Today's Requests */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  TODAY'S REQUESTS
                </span>
                <ClipboardList className="w-4 h-4 text-amber-500" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {totalOrders}
              </p>
            </div>

            {/* Card 2: Pending Requests */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  PENDING REQUESTS
                </span>
                <Hourglass className="w-4 h-4 text-stone-400" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {pendingOrders < 10 ? `0${pendingOrders}` : pendingOrders}
              </p>
            </div>

            {/* Card 3: Products */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  PRODUCTS
                </span>
                <Package className="w-4 h-4 text-stone-400" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {productsCount}
              </p>
            </div>

            {/* Card 4: Low Stock */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  LOW STOCK
                </span>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <p className="font-serif text-4xl font-bold text-red-600">
                {lowStockProducts.length}
              </p>
            </div>

          </div>

          {/* Middle Section: Request Overview Chart & Status Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Request Overview Bar Chart */}
            <div className="lg:col-span-8 bg-white border border-gray-200/90 rounded-2xl p-7 space-y-6 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-gray-900">
                  Request Overview
                </h2>
                <button className="bg-stone-100 border border-stone-200 rounded-lg px-3 py-1.5 text-xs font-poppins font-medium text-gray-700 flex items-center gap-1.5">
                  <span>{timeFilter}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              {/* Bar Chart Visualization */}
              <div className="pt-6 pb-2 space-y-4">
                <div className="h-44 flex items-end justify-between gap-3 px-4 border-b border-gray-200/80">
                  {/* Mon */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '35%' }} />
                  </div>
                  {/* Tue */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '50%' }} />
                  </div>
                  {/* Wed */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '22%' }} />
                  </div>
                  {/* Thu */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '65%' }} />
                  </div>
                  {/* Fri */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '90%' }} />
                  </div>
                  {/* Sat (Highlighted) */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-[#FDE68A] rounded-t-md transition-all group-hover:bg-[#F59E0B]" style={{ height: '55%' }} />
                  </div>
                  {/* Sun */}
                  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full bg-stone-200/80 rounded-t-md transition-all group-hover:bg-stone-300" style={{ height: '80%' }} />
                  </div>
                </div>

                {/* Days Labels */}
                <div className="flex justify-between text-[11px] font-poppins text-gray-400 px-4">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
            </div>

            {/* Status Summary List */}
            <div className="lg:col-span-4 bg-white border border-gray-200/90 rounded-2xl p-7 space-y-6 shadow-2xs">
              <h2 className="font-serif text-2xl font-bold text-gray-900">
                Status Summary
              </h2>

              <div className="space-y-4 font-noto text-xs">
                <div className="flex items-center justify-between py-1 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    <span className="text-gray-700">New Requests</span>
                  </div>
                  <span className="font-poppins font-bold text-gray-900 text-sm">08</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                    <span className="text-gray-700">Under Review</span>
                  </div>
                  <span className="font-poppins font-bold text-gray-900 text-sm">05</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="text-gray-700">Kanna Contacted</span>
                  </div>
                  <span className="font-poppins font-bold text-gray-900 text-sm">06</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-600" />
                    <span className="text-gray-700">Confirmed</span>
                  </div>
                  <span className="font-poppins font-bold text-gray-900 text-sm">03</span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-black" />
                    <span className="text-gray-700">Completed</span>
                  </div>
                  <span className="font-poppins font-bold text-gray-900 text-sm">12</span>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Section: Recent Requests Table & Stock Alerts + Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Recent Requests Table */}
            <div className="lg:col-span-8 bg-white border border-gray-200/90 rounded-2xl p-7 space-y-6 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-gray-900">
                  Recent Requests
                </h2>
                <Link href="/admin/requests" className="font-poppins text-xs font-semibold text-gray-500 hover:text-black transition-colors">
                  View All
                </Link>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left font-noto text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3 pr-4">REQUEST ID</th>
                      <th className="py-3 px-4">CUSTOMER</th>
                      <th className="py-3 px-4">PRODUCTS</th>
                      <th className="py-3 px-4 text-center">ITEMS</th>
                      <th className="py-3 px-4">DATE</th>
                      <th className="py-3 pl-4 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-800">
                    {dbOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-400 font-noto text-xs">
                          No customer orders received yet.
                        </td>
                      </tr>
                    ) : (
                      dbOrders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-4 pr-4 font-poppins font-bold text-gray-900">
                            #{order.requestId || order.id.slice(0, 8)}
                          </td>
                          <td className="py-4 px-4 font-medium text-gray-900">
                            {order.customerName || 'Customer'}
                          </td>
                          <td className="py-4 px-4 text-gray-500 max-w-[180px] truncate">
                            {order.items && order.items.length > 0 ? `${order.items[0].productName}${order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}` : 'Order Request'}
                          </td>
                          <td className="py-4 px-4 font-poppins font-semibold text-center text-gray-900">
                            {order.totalUnitsCount || order.items?.length || 0}
                          </td>
                          <td className="py-4 px-4 text-gray-500">
                            {order.submittedDate || 'Recent'}
                          </td>
                          <td className="py-4 pl-4 text-right">
                            <span className="bg-amber-100/70 text-amber-800 text-[10px] font-poppins font-bold px-2.5 py-1 rounded-full inline-block">
                              {order.statusLabel || order.status || 'SUBMITTED'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Stock Alerts & Today's Activity Right Column */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Stock Alerts Card */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  Stock Alerts
                </h3>

                <div className="space-y-3">
                  {/* Alert 1: Out of Stock */}
                  <Link href="/admin/inventory" className="block bg-red-50/60 border border-red-200/80 rounded-xl p-3.5 hover:bg-red-50 transition-colors group">
                    <div className="flex items-center justify-between text-xs font-noto">
                      <div>
                        <p className="font-bold text-gray-900">Rocket Special</p>
                        <p className="text-red-600 font-semibold text-[11px] pt-0.5">Out of Stock</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-red-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>

                  {/* Alert 2: Low Stock */}
                  <Link href="/admin/inventory" className="block bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 hover:bg-amber-50 transition-colors group">
                    <div className="flex items-center justify-between text-xs font-noto">
                      <div>
                        <p className="font-bold text-gray-900">Flower Pots Big</p>
                        <p className="text-amber-800 font-semibold text-[11px] pt-0.5">Low Stock (3 remaining)</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Today's Activity */}
              <div className="bg-white border border-gray-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  Today's Activity
                </h3>

                <div className="space-y-4 font-noto text-xs border-l-2 border-stone-200 pl-4">
                  {/* Activity 1 */}
                  <div className="relative space-y-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 absolute -left-[21px] top-1" />
                    <p className="font-bold text-gray-900">New Request #KANNA-005</p>
                    <p className="text-gray-400 text-[11px]">10:42 AM</p>
                  </div>

                  {/* Activity 2 */}
                  <div className="relative space-y-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 absolute -left-[21px] top-1" />
                    <p className="font-bold text-gray-900">Status changed: <span className="italic font-normal">Kanna Contacted</span></p>
                    <p className="text-gray-400 text-[11px]">09:15 AM - Request #KANNA-002</p>
                  </div>

                  {/* Activity 3 */}
                  <div className="relative space-y-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 absolute -left-[21px] top-1" />
                    <p className="font-bold text-gray-900">Inventory Alert: Rocket Special</p>
                    <p className="text-gray-400 text-[11px]">08:30 AM - Reached 0 stock</p>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
