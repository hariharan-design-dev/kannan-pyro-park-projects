'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  Search, 
  Bell, 
  User, 
  Download, 
  ChevronDown, 
  ArrowRight, 
  MessageSquare, 
  Phone, 
  ChevronLeft, 
  ChevronRight,
  ChevronUp,
  ClipboardList,
  CheckCircle2,
  Clock,
  Check,
  Circle,
  MapPin,
  PackageCheck,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export interface ProductBreakdown {
  id: string;
  name: string;
  quantity: number;
  priceAtRequest: number;
}

export interface AdminRequestItem {
  id: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  productsSummary: string;
  itemsCount: number;
  requestDate: string;
  totalValue: number;
  status: 'NEW' | 'REVIEW' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  isNew?: boolean;
  items: ProductBreakdown[];
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<AdminRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All Statuses');
  const [dateRange, setDateRange] = useState<string>('Last 7 Days');

  // ID of currently expanded request
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);

  // Minimum threshold config check (default ₹3,000)
  const minimumRequestThreshold = 3000;

  React.useEffect(() => {
    async function loadData() {
      try {
        const { fetchAdminOrders } = await import('@/lib/requests-service');
        const dbOrders = await fetchAdminOrders();
        if (dbOrders) {
          const mapped: AdminRequestItem[] = dbOrders.map((o) => {
            const prodSummary = o.items.length > 0
              ? `${o.items[0].productName}${o.items.length > 1 ? ` + ${o.items.length - 1} more` : ''}`
              : 'Product Request';

            let mappedStatus: AdminRequestItem['status'] = 'NEW';
            const s = (o.status || '').toUpperCase();
            if (s === 'SUBMITTED' || s === 'NEW' || s === 'REQUEST_RECEIVED') mappedStatus = 'NEW';
            else if (s === 'REVIEW' || s === 'UNDER_REVIEW' || s === 'IN_DISCUSSION') mappedStatus = 'REVIEW';
            else if (s === 'CONFIRMED') mappedStatus = 'CONFIRMED';
            else if (s === 'COMPLETED') mappedStatus = 'COMPLETED';
            else if (s === 'CANCELLED') mappedStatus = 'CANCELLED';

            return {
              id: o.id,
              customerName: o.customerName,
              customerMobile: o.customerMobile,
              customerAddress: o.customerAddress,
              productsSummary: prodSummary,
              itemsCount: o.totalUnitsCount,
              requestDate: o.submittedDate,
              totalValue: o.estimatedTotal,
              status: mappedStatus,
              isNew: mappedStatus === 'NEW',
              items: o.items.map((i) => ({
                id: i.id,
                name: i.productName,
                quantity: i.quantity,
                priceAtRequest: i.unitPrice,
              })),
            };
          });
          setRequests(mapped);
        } else {
          setRequests([]);
        }
      } catch (err) {
        console.error('Failed to fetch admin orders from DB:', err);
        setRequests([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Stats Calculations
  const stats = useMemo(() => {
    const total = requests.length;
    const newCount = requests.filter((r) => r.status === 'NEW').length;
    const reviewCount = requests.filter((r) => r.status === 'REVIEW').length;
    const confirmedCount = requests.filter((r) => r.status === 'CONFIRMED').length;
    const completedCount = requests.filter((r) => r.status === 'COMPLETED').length;

    return { total, newCount, reviewCount, confirmedCount, completedCount };
  }, [requests]);

  // Filtering Logic
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        r.id.toLowerCase().includes(query) ||
        r.customerName.toLowerCase().includes(query) ||
        r.customerMobile.includes(query) ||
        r.productsSummary.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === 'All Statuses' || r.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [requests, searchQuery, selectedStatus]);

  const toggleExpand = (id: string) => {
    setExpandedRequestId((prev) => (prev === id ? null : id));
  };

  const handleUpdateStatus = async (id: string, newStatus: AdminRequestItem['status']) => {
    try {
      const { updateOrderStatus } = await import('@/lib/requests-service');
      await updateOrderStatus(id, newStatus);

      setRequests((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            return { ...r, status: newStatus, isNew: false };
          }
          return r;
        })
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update status in database.');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Shared Admin Sidebar Navigation (Requests active) */}
      <AdminSidebar activeTab="requests" />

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
          
          {/* Header Title Section */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                Requests
              </h1>
              <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
                Review and manage customer product requests.
              </p>
            </div>

            {/* Export Report Action */}
            <button className="bg-white border border-gray-300 hover:bg-stone-50 text-gray-700 font-poppins text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-2xs transition-colors shrink-0">
              <Download className="w-4 h-4 text-gray-500" />
              <span>Export Report</span>
            </button>
          </div>

          {/* Top 5 Operational Statistic Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            
            {/* Card 1: TOTAL */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-2">
              <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                TOTAL
              </span>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {stats.total}
              </p>
            </div>

            {/* Card 2: NEW (Highlighted Dark Navy Card) */}
            <div className="bg-[#0B132B] border border-gray-800 text-white rounded-2xl p-6 shadow-md space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="font-poppins text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  NEW
                </span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              </div>
              <p className="font-serif text-4xl font-bold text-white">
                {stats.newCount < 10 ? `0${stats.newCount}` : stats.newCount}
              </p>
            </div>

            {/* Card 3: REVIEW */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-2">
              <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                REVIEW
              </span>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {stats.reviewCount < 10 ? `0${stats.reviewCount}` : stats.reviewCount}
              </p>
            </div>

            {/* Card 4: CONFIRMED */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-2">
              <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                CONFIRMED
              </span>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {stats.confirmedCount}
              </p>
            </div>

            {/* Card 5: COMPLETED */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-2">
              <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                COMPLETED
              </span>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {stats.completedCount}
              </p>
            </div>

          </div>

          {/* Filter Controls Bar */}
          <div className="bg-white border border-gray-200/90 rounded-2xl p-5 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            
            {/* Search Input */}
            <div className="sm:col-span-5 space-y-1">
              <label className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                SEARCH
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by Request ID or customer name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-50/70 border border-stone-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Status Filter Dropdown */}
            <div className="sm:col-span-3.5 space-y-1">
              <label className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                STATUS
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
              >
                <option value="All Statuses">All Statuses</option>
                <option value="NEW">NEW</option>
                <option value="REVIEW">REVIEW</option>
                <option value="CONFIRMED">CONFIRMED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>

            {/* Date Range Dropdown */}
            <div className="sm:col-span-3.5 space-y-1">
              <label className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                DATE RANGE
              </label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
              >
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="Last 30 Days">Last 30 Days</option>
                <option value="All Time">All Time</option>
              </select>
            </div>

          </div>

          {/* Main Requests Table Container */}
          <div className="bg-white border border-gray-200/90 rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-noto text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-stone-50/40">
                    <th className="py-4 pl-6 pr-4">REQUEST ID</th>
                    <th className="py-4 px-4">CUSTOMER</th>
                    <th className="py-4 px-4">PRODUCTS</th>
                    <th className="py-4 px-4">VALUE</th>
                    <th className="py-4 px-4">STATUS</th>
                    <th className="py-4 pr-6 pl-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-gray-500 font-noto text-xs">
                        No customer requests match your search or filter parameters.
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req) => {
                      const isExpanded = expandedRequestId === req.id;

                      return (
                        <React.Fragment key={req.id}>
                          {/* Main Row */}
                          <tr className={`transition-colors group ${isExpanded ? 'bg-[#FAF8F6]' : 'hover:bg-stone-50/60'}`}>
                            
                            {/* Request ID */}
                            <td className="py-5 pl-6 pr-4 font-poppins font-bold text-gray-900 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span>#{req.id}</span>
                                {req.isNew && (
                                  <span className="w-2 h-2 rounded-full bg-amber-500" title="New Request" />
                                )}
                              </div>
                            </td>

                            {/* Customer Info */}
                            <td className="py-5 px-4 space-y-1">
                              <div className="font-bold text-gray-900 text-xs">
                                {req.customerName}
                              </div>
                              <div className="text-gray-400 text-[11px] font-noto">
                                {req.customerMobile}
                              </div>
                            </td>

                            {/* Products Summary & Items Count */}
                            <td className="py-5 px-4 space-y-0.5 max-w-[200px]">
                              <p className="font-medium text-gray-900 text-xs truncate">
                                {req.productsSummary}
                              </p>
                              <p className="text-gray-400 text-[11px] font-noto">
                                {req.itemsCount} items total
                              </p>
                            </td>

                            {/* Request Total Value */}
                            <td className="py-5 px-4 font-poppins font-bold text-sm text-gray-900 whitespace-nowrap">
                              ₹{req.totalValue.toLocaleString()}
                            </td>

                            {/* Status Badge */}
                            <td className="py-5 px-4">
                              {req.status === 'NEW' && (
                                <span className="bg-amber-100/80 text-amber-900 text-[10px] font-poppins font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                                  NEW
                                </span>
                              )}

                              {req.status === 'REVIEW' && (
                                <span className="bg-stone-100 text-stone-700 text-[10px] font-poppins font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
                                  REVIEW
                                </span>
                              )}

                              {req.status === 'CONFIRMED' && (
                                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-poppins font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                                  CONFIRMED
                                </span>
                              )}

                              {req.status === 'COMPLETED' && (
                                <span className="bg-black text-white text-[10px] font-poppins font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                  COMPLETED
                                </span>
                              )}
                            </td>

                            {/* Action: Toggle Expand / Collapse */}
                            <td className="py-5 pr-6 pl-4 text-right">
                              <button
                                type="button"
                                onClick={() => toggleExpand(req.id)}
                                className={`font-poppins font-bold text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                                  isExpanded
                                    ? 'bg-[#0B132B] text-white shadow-xs'
                                    : 'text-[#8C7318] hover:bg-amber-50/80 hover:underline'
                                }`}
                              >
                                <span>{isExpanded ? 'Hide Details' : 'View'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ArrowRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </td>

                          </tr>

                          {/* Expanded Detail View Dropdown Section inside SAME card */}
                          {isExpanded && (
                            <tr className="bg-[#FAF8F6] border-b border-gray-200">
                              <td colSpan={6} className="p-6 sm:p-8 space-y-8 border-l-4 border-l-[#8C7318]">
                                
                                {/* Top Expanded Header & Quick Communication Row */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-2xs">
                                  {/* Customer Info & Address */}
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                      <h3 className="font-serif font-bold text-xl text-gray-900">
                                        {req.customerName}
                                      </h3>
                                      <span className="font-mono text-xs text-gray-500 bg-stone-100 px-2.5 py-0.5 rounded-md">
                                        #{req.id}
                                      </span>
                                    </div>
                                    <p className="font-noto text-xs text-gray-600 flex items-center gap-1.5">
                                      <MapPin className="w-3.5 h-3.5 text-[#8C7318] shrink-0" />
                                      <span>{req.customerAddress}</span>
                                    </p>
                                  </div>

                                  {/* Quick Communication Buttons */}
                                  <div className="flex items-center gap-3 shrink-0">
                                    <a
                                      href={`https://wa.me/${req.customerMobile.replace(/[^0-9]/g, '')}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-poppins text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-xs transition-colors"
                                    >
                                      <MessageSquare className="w-3.5 h-3.5" />
                                      <span>WhatsApp</span>
                                    </a>

                                    <a
                                      href={`tel:${req.customerMobile}`}
                                      className="bg-blue-600 hover:bg-blue-700 text-white font-poppins text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-xs transition-colors"
                                    >
                                      <Phone className="w-3.5 h-3.5" />
                                      <span>Call Customer</span>
                                    </a>
                                  </div>
                                </div>

                                {/* 2 Columns Breakdown: Products List + Status Progression */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                  
                                  {/* LEFT: Requested Products Breakdown Table */}
                                  <div className="lg:col-span-7 bg-white border border-gray-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                                    <h4 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
                                      <span>Requested Products</span>
                                      <span className="text-xs font-poppins font-normal text-gray-400">
                                        ({req.itemsCount} total units)
                                      </span>
                                    </h4>

                                    <div className="overflow-x-auto">
                                      <table className="w-full text-left font-noto text-xs border-collapse">
                                        <thead>
                                          <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                            <th className="py-2.5 pr-4">PRODUCT NAME</th>
                                            <th className="py-2.5 px-3 text-center">QTY</th>
                                            <th className="py-2.5 px-3 text-right">REQUEST PRICE</th>
                                            <th className="py-2.5 pl-4 text-right">SUBTOTAL</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 text-gray-800">
                                          {req.items.map((item) => {
                                            const subtotal = item.quantity * item.priceAtRequest;
                                            return (
                                              <tr key={item.id}>
                                                <td className="py-3 pr-4 font-semibold text-gray-900">
                                                  {item.name}
                                                </td>
                                                <td className="py-3 px-3 text-center font-poppins font-semibold">
                                                  {item.quantity}
                                                </td>
                                                <td className="py-3 px-3 text-right font-noto text-gray-500">
                                                  ₹{item.priceAtRequest}
                                                </td>
                                                <td className="py-3 pl-4 text-right font-poppins font-bold text-gray-900">
                                                  ₹{subtotal.toLocaleString()}
                                                </td>
                                              </tr>
                                            );
                                          })}
                                        </tbody>
                                      </table>
                                    </div>

                                    {/* Request Summary & Minimum Threshold Note */}
                                    <div className="pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                      <div className="flex items-center gap-2 text-xs font-noto text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>Meets minimum request value threshold (&gt; ₹{minimumRequestThreshold.toLocaleString()})</span>
                                      </div>

                                      <div className="text-right">
                                        <span className="font-serif text-xs text-gray-500 block">Request Total</span>
                                        <span className="font-poppins font-bold text-xl text-gray-900">
                                          ₹{req.totalValue.toLocaleString()}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* RIGHT: Visual Status Progression & Real-Time Marker System */}
                                  <div className="lg:col-span-5 bg-white border border-gray-200/90 rounded-2xl p-6 space-y-6 shadow-2xs">
                                    <div className="space-y-1">
                                      <h4 className="font-serif font-bold text-lg text-gray-900">
                                        Status Progression
                                      </h4>
                                      <p className="font-noto text-xs text-gray-400">
                                        Update request status to communicate progress to customer.
                                      </p>
                                    </div>

                                    {/* Vertical Status Timeline Step Markers */}
                                    <div className="space-y-4 relative pl-6 border-l-2 border-stone-200 font-noto text-xs">
                                      
                                      {/* Step 1: Request Received */}
                                      <div className="relative">
                                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold absolute -left-[35px] top-0.5 shadow-2xs">
                                          ✓
                                        </span>
                                        <div>
                                          <p className="font-bold text-gray-900">Request Received</p>
                                          <p className="text-gray-400 text-[11px]">{req.requestDate}</p>
                                        </div>
                                      </div>

                                      {/* Step 2: Under Verification / REVIEW */}
                                      <div className="relative pt-1">
                                        {req.status === 'NEW' ? (
                                          <span className="w-5 h-5 rounded-full bg-stone-200 text-gray-500 flex items-center justify-center text-[10px] absolute -left-[35px] top-1.5">
                                            ○
                                          </span>
                                        ) : (
                                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold absolute -left-[35px] top-1.5 shadow-2xs">
                                            ✓
                                          </span>
                                        )}
                                        <div>
                                          <p className={`font-bold ${req.status === 'REVIEW' ? 'text-[#8C7318]' : req.status === 'NEW' ? 'text-gray-400' : 'text-gray-900'}`}>
                                            Under Verification (REVIEW)
                                          </p>
                                          <p className="text-gray-400 text-[11px]">Admin manually reviewing items</p>
                                        </div>
                                      </div>

                                      {/* Step 3: Confirmed */}
                                      <div className="relative pt-1">
                                        {req.status === 'CONFIRMED' || req.status === 'COMPLETED' ? (
                                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold absolute -left-[35px] top-1.5 shadow-2xs">
                                            ✓
                                          </span>
                                        ) : (
                                          <span className="w-5 h-5 rounded-full bg-stone-200 text-gray-500 flex items-center justify-center text-[10px] absolute -left-[35px] top-1.5">
                                            ○
                                          </span>
                                        )}
                                        <div>
                                          <p className={`font-bold ${req.status === 'CONFIRMED' ? 'text-[#8C7318]' : req.status === 'COMPLETED' ? 'text-gray-900' : 'text-gray-400'}`}>
                                            Confirmed
                                          </p>
                                          <p className="text-gray-400 text-[11px]">Stock reserved & confirmed</p>
                                        </div>
                                      </div>

                                      {/* Step 4: Completed */}
                                      <div className="relative pt-1">
                                        {req.status === 'COMPLETED' ? (
                                          <span className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold absolute -left-[35px] top-1.5 shadow-2xs">
                                            ✓
                                          </span>
                                        ) : (
                                          <span className="w-5 h-5 rounded-full bg-stone-200 text-gray-500 flex items-center justify-center text-[10px] absolute -left-[35px] top-1.5">
                                            ○
                                          </span>
                                        )}
                                        <div>
                                          <p className={`font-bold ${req.status === 'COMPLETED' ? 'text-black' : 'text-gray-400'}`}>
                                            Completed
                                          </p>
                                          <p className="text-gray-400 text-[11px]">Fulfilled & closed</p>
                                        </div>
                                      </div>

                                    </div>

                                    {/* Real-Time Status Update Action Buttons */}
                                    <div className="space-y-2 pt-2 border-t border-gray-100">
                                      <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                                        UPDATE STATUS
                                      </span>
                                      <div className="grid grid-cols-3 gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleUpdateStatus(req.id, 'REVIEW')}
                                          className={`py-2 px-2 rounded-lg font-poppins text-[11px] font-semibold border transition-all ${
                                            req.status === 'REVIEW'
                                              ? 'bg-stone-800 text-white border-stone-800'
                                              : 'bg-white border-gray-300 text-gray-700 hover:bg-stone-50'
                                          }`}
                                        >
                                          Set REVIEW
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleUpdateStatus(req.id, 'CONFIRMED')}
                                          className={`py-2 px-2 rounded-lg font-poppins text-[11px] font-semibold border transition-all ${
                                            req.status === 'CONFIRMED'
                                              ? 'bg-indigo-600 text-white border-indigo-600'
                                              : 'bg-white border-gray-300 text-gray-700 hover:bg-stone-50'
                                          }`}
                                        >
                                          CONFIRM
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleUpdateStatus(req.id, 'COMPLETED')}
                                          className={`py-2 px-2 rounded-lg font-poppins text-[11px] font-semibold border transition-all ${
                                            req.status === 'COMPLETED'
                                              ? 'bg-black text-white border-black'
                                              : 'bg-white border-gray-300 text-gray-700 hover:bg-stone-50'
                                          }`}
                                        >
                                          COMPLETE
                                        </button>
                                      </div>
                                    </div>

                                  </div>

                                </div>

                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}

                </tbody>
              </table>
            </div>

            {/* Table Footer Pagination */}
            <div className="p-4 px-6 border-t border-gray-100 flex items-center justify-between font-noto text-xs text-gray-500">
              <span>Showing 1-10 of {filteredRequests.length} requests</span>
              <div className="flex items-center gap-1">
                <button className="bg-stone-50 border border-stone-200 rounded-lg p-1.5 text-gray-400 hover:text-black hover:bg-stone-100 transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="bg-stone-50 border border-stone-200 rounded-lg p-1.5 text-gray-400 hover:text-black hover:bg-stone-100 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
