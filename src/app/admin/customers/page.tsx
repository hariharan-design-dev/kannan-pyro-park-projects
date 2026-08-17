'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  Search, 
  Bell, 
  User, 
  Users, 
  UserCheck, 
  UserPlus, 
  Ticket, 
  ChevronUp, 
  ChevronDown, 
  ArrowRight, 
  MessageSquare, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  RotateCcw,
  ShoppingBag
} from 'lucide-react';

export interface CustomerRequestHistoryItem {
  id: string;
  date: string;
  itemsCount: number;
  totalAmount: number;
  status: 'NEW' | 'REVIEW' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
}

export interface AdminCustomerItem {
  id: string;
  name: string;
  initials: string;
  mobile: string;
  email: string;
  fullAddress: string;
  requestCount: number;
  lastRequestId: string;
  lastRequestDate: string;
  status: 'Active' | 'Inactive';
  type: 'Regular Customer' | 'New Customer';
  history: CustomerRequestHistoryItem[];
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    async function loadCustomers() {
      setIsLoading(true);
      try {
        const { createBrowserSupabaseClient } = await import('@/lib/supabase');
        const supabase = createBrowserSupabaseClient();
        
        // Query profiles
        const { data: profiles } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'customer');

        // Query requests
        const { fetchAdminOrders } = await import('@/lib/requests-service');
        const orders = (await fetchAdminOrders()) || [];

        if (profiles && profiles.length > 0) {
          const mapped: AdminCustomerItem[] = profiles.map((p: any) => {
            const customerOrders = orders.filter((o) => o.customerName === p.full_name || o.customerName === p.username || o.customerMobile === p.mobile);
            const reqCount = customerOrders.length;
            const lastOrder = customerOrders[0];

            return {
              id: p.id,
              name: p.full_name || p.username || 'Customer',
              initials: (p.full_name || p.username || 'C').slice(0, 1).toUpperCase(),
              mobile: p.mobile || 'N/A',
              email: p.email || 'N/A',
              fullAddress: p.address || 'No address provided',
              requestCount: reqCount,
              lastRequestId: lastOrder ? `#${lastOrder.requestId}` : 'No orders',
              lastRequestDate: lastOrder ? lastOrder.submittedDate : 'N/A',
              status: p.is_active ? 'Active' : 'Inactive',
              type: reqCount > 2 ? 'Regular Customer' : 'New Customer',
              history: customerOrders.map((o) => ({
                id: `#${o.requestId}`,
                date: o.submittedDate,
                itemsCount: o.totalUnitsCount || o.items?.length || 0,
                totalAmount: o.estimatedTotal || 0,
                status: (o.status as any) || 'NEW',
              })),
            };
          });
          setCustomers(mapped);
        } else {
          setCustomers([]);
        }
      } catch (err) {
        console.error('Failed to load customers from DB:', err);
        setCustomers([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadCustomers();
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [requestActivityFilter, setRequestActivityFilter] = useState('All Activity');
  const [lastRequestFilter, setLastRequestFilter] = useState('All Time');
  const [customerTypeFilter, setCustomerTypeFilter] = useState('All Types');

  // Currently expanded customer row ID
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalCustomers = 486; // Preserved metric
    const activeCustomers = 312;
    const newCustomers = 28;
    const activeRequests = 46;

    return { totalCustomers, activeCustomers, newCustomers, activeRequests };
  }, []);

  // Filtering Logic
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      // Search by Name, Mobile, Email
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(query) ||
        c.mobile.includes(query) ||
        c.email.toLowerCase().includes(query);

      // Request Activity Filter
      let matchesActivity = true;
      if (requestActivityFilter === 'High Activity (3+)') {
        matchesActivity = c.requestCount >= 3;
      } else if (requestActivityFilter === 'Single Request') {
        matchesActivity = c.requestCount === 1;
      } else if (requestActivityFilter === 'No Requests') {
        matchesActivity = c.requestCount === 0;
      }

      // Customer Type Filter
      let matchesType = true;
      if (customerTypeFilter !== 'All Types') {
        matchesType = c.type === customerTypeFilter;
      }

      return matchesSearch && matchesActivity && matchesType;
    });
  }, [customers, searchQuery, requestActivityFilter, customerTypeFilter]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setRequestActivityFilter('All Activity');
    setLastRequestFilter('All Time');
    setCustomerTypeFilter('All Types');
  };

  const toggleExpand = (id: string) => {
    setExpandedCustomerId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen flex bg-[#FAF8F6] text-gray-900 font-noto select-none">
      
      {/* Shared Admin Sidebar Navigation (Customers active) */}
      <AdminSidebar activeTab="customers" />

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
          <div className="space-y-1">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              Customers
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light leading-relaxed">
              View customers and their request activity.
            </p>
          </div>

          {/* Top 4 Summary Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: TOTAL CUSTOMERS */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  TOTAL CUSTOMERS
                </span>
                <Users className="w-4 h-4" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.totalCustomers}
              </p>
            </div>

            {/* Card 2: ACTIVE CUSTOMERS */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  ACTIVE CUSTOMERS
                </span>
                <UserCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.activeCustomers}
              </p>
            </div>

            {/* Card 3: NEW CUSTOMERS */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  NEW CUSTOMERS
                </span>
                <UserPlus className="w-4 h-4 text-amber-500" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.newCustomers}
              </p>
            </div>

            {/* Card 4: ACTIVE REQUESTS */}
            <div className="bg-white border border-gray-200/90 rounded-2xl p-6 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-gray-400">
                <span className="font-poppins text-[10px] font-bold uppercase tracking-wider">
                  ACTIVE REQUESTS
                </span>
                <Ticket className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="font-serif text-4xl font-bold text-gray-900">
                {summaryMetrics.activeRequests}
              </p>
            </div>

          </div>

          {/* Filter Controls Bar */}
          <div className="bg-white border border-gray-200/90 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              
              {/* Search Box */}
              <div className="sm:col-span-6 relative">
                <input
                  type="text"
                  placeholder="Search customers by name, mobile or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-50/70 border border-stone-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              </div>

              {/* Dropdown Filters */}
              <div className="sm:col-span-6 flex flex-wrap items-center gap-3 justify-start sm:justify-end">
                <select
                  value={requestActivityFilter}
                  onChange={(e) => setRequestActivityFilter(e.target.value)}
                  className="bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                >
                  <option value="All Activity">Request Activity</option>
                  <option value="High Activity (3+)">High Activity (3+)</option>
                  <option value="Single Request">Single Request</option>
                  <option value="No Requests">No Requests</option>
                </select>

                <select
                  value={lastRequestFilter}
                  onChange={(e) => setLastRequestFilter(e.target.value)}
                  className="bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                >
                  <option value="All Time">Last Request</option>
                  <option value="Recent (7 Days)">Recent (7 Days)</option>
                  <option value="This Month">This Month</option>
                </select>

                <select
                  value={customerTypeFilter}
                  onChange={(e) => setCustomerTypeFilter(e.target.value)}
                  className="bg-stone-50/70 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-noto text-gray-800 focus:outline-none focus:border-[#8C7318] focus:bg-white transition-all"
                >
                  <option value="All Types">Customer Type</option>
                  <option value="Regular Customer">Regular Customer</option>
                  <option value="New Customer">New Customer</option>
                </select>
              </div>

            </div>

            {/* Clear Filters Link */}
            {(searchQuery || requestActivityFilter !== 'All Activity' || customerTypeFilter !== 'All Types') && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="font-poppins text-xs font-semibold text-gray-500 hover:text-black transition-colors inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear Filters</span>
                </button>
              </div>
            )}
          </div>

          {/* Customer Table Container */}
          <div className="bg-white border border-gray-200/90 rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-noto text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-stone-50/40">
                    <th className="py-4 pl-6 pr-4">CUSTOMER</th>
                    <th className="py-4 px-4">CONTACT</th>
                    <th className="py-4 px-4">REQUESTS</th>
                    <th className="py-4 px-4">LAST REQUEST</th>
                    <th className="py-4 px-4">STATUS</th>
                    <th className="py-4 pr-6 pl-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-gray-500 font-noto text-xs">
                        No customers found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((cust) => {
                      const isExpanded = expandedCustomerId === cust.id;

                      return (
                        <React.Fragment key={cust.id}>
                          {/* Main Row */}
                          <tr className={`transition-colors group ${isExpanded ? 'bg-[#FAF8F6]' : 'hover:bg-stone-50/60'}`}>
                            
                            {/* CUSTOMER (Avatar + Name) */}
                            <td className="py-5 pl-6 pr-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-stone-100 border border-stone-200 font-serif font-bold text-sm text-gray-800 flex items-center justify-center shrink-0">
                                  {cust.initials}
                                </div>
                                <span className="font-bold text-gray-900 text-xs">
                                  {cust.name}
                                </span>
                              </div>
                            </td>

                            {/* CONTACT (Mobile + Email) */}
                            <td className="py-5 px-4 space-y-0.5">
                              <div className="font-medium text-gray-900 text-xs">
                                {cust.mobile}
                              </div>
                              <div className="text-gray-400 text-[11px] font-noto">
                                {cust.email}
                              </div>
                            </td>

                            {/* REQUESTS COUNT */}
                            <td className="py-5 px-4 font-poppins font-bold text-xs text-gray-900 whitespace-nowrap">
                              {cust.requestCount} {cust.requestCount === 1 ? 'Request' : 'Requests'}
                            </td>

                            {/* LAST REQUEST (ID + Date) */}
                            <td className="py-5 px-4 space-y-0.5">
                              <div className="font-poppins font-bold text-xs text-gray-900">
                                #{cust.lastRequestId}
                              </div>
                              <div className="text-gray-400 text-[11px] font-noto">
                                {cust.lastRequestDate}
                              </div>
                            </td>

                            {/* STATUS BADGE */}
                            <td className="py-5 px-4">
                              <span className="bg-emerald-50 text-emerald-700 font-poppins font-bold text-[10px] px-2.5 py-1 rounded-full inline-block">
                                {cust.status}
                              </span>
                            </td>

                            {/* ACTION: View / Hide Toggle */}
                            <td className="py-5 pr-6 pl-4 text-right">
                              <button
                                type="button"
                                onClick={() => toggleExpand(cust.id)}
                                className={`font-poppins font-bold text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                                  isExpanded
                                    ? 'bg-[#0B132B] text-white shadow-xs'
                                    : 'text-[#8C7318] hover:bg-amber-50/80 hover:underline'
                                }`}
                              >
                                <span>{isExpanded ? 'Hide' : 'View'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ArrowRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </td>

                          </tr>

                          {/* Expanded Customer Details Accordion Section */}
                          {isExpanded && (
                            <tr className="bg-[#FAF8F6] border-b border-gray-200">
                              <td colSpan={6} className="p-6 sm:p-8 space-y-8 border-l-4 border-l-[#8C7318]">
                                
                                {/* 2 Columns Breakdown: Customer Info & Communication + Request History */}
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                  
                                  {/* LEFT: Customer Full Details & Quick Communication Actions */}
                                  <div className="lg:col-span-5 bg-white border border-gray-200/90 rounded-2xl p-6 space-y-5 shadow-2xs">
                                    <div className="flex items-center gap-3">
                                      <div className="w-12 h-12 rounded-full bg-[#0B132B] text-white font-serif font-bold text-lg flex items-center justify-center">
                                        {cust.initials}
                                      </div>
                                      <div className="space-y-0.5">
                                        <h3 className="font-serif font-bold text-xl text-gray-900">
                                          {cust.name}
                                        </h3>
                                        <span className="bg-stone-100 text-stone-600 text-[10px] font-poppins font-semibold px-2 py-0.5 rounded-md">
                                          {cust.type}
                                        </span>
                                      </div>
                                    </div>

                                    <hr className="border-gray-100" />

                                    <div className="space-y-3 font-noto text-xs text-gray-700">
                                      <div>
                                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                                          MOBILE NUMBER
                                        </span>
                                        <span className="font-semibold text-gray-900">{cust.mobile}</span>
                                      </div>

                                      <div>
                                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                                          EMAIL ADDRESS
                                        </span>
                                        <span className="font-semibold text-gray-900">{cust.email}</span>
                                      </div>

                                      <div>
                                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                                          FULL DELIVERY ADDRESS
                                        </span>
                                        <p className="text-gray-600 leading-relaxed pt-0.5 flex items-start gap-1.5">
                                          <MapPin className="w-3.5 h-3.5 text-[#8C7318] shrink-0 mt-0.5" />
                                          <span>{cust.fullAddress}</span>
                                        </p>
                                      </div>
                                    </div>

                                    <hr className="border-gray-100" />

                                    {/* Communication Buttons */}
                                    <div className="flex items-center gap-3 pt-1">
                                      <a
                                        href={`https://wa.me/${cust.mobile.replace(/[^0-9]/g, '')}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-poppins text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
                                      >
                                        <MessageSquare className="w-3.5 h-3.5" />
                                        <span>WhatsApp</span>
                                      </a>

                                      <a
                                        href={`tel:${cust.mobile}`}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-poppins text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
                                      >
                                        <Phone className="w-3.5 h-3.5" />
                                        <span>Call</span>
                                      </a>
                                    </div>
                                  </div>

                                  {/* RIGHT: Complete Request History Table */}
                                  <div className="lg:col-span-7 bg-white border border-gray-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                                    <div className="flex items-center justify-between">
                                      <h4 className="font-serif font-bold text-lg text-gray-900">
                                        Request History
                                      </h4>
                                      <span className="font-poppins text-xs font-semibold text-gray-500">
                                        {cust.history.length} Requests Submitted
                                      </span>
                                    </div>

                                    {cust.history.length === 0 ? (
                                      <p className="font-noto text-xs text-gray-400 py-6 text-center">
                                        No requests submitted yet.
                                      </p>
                                    ) : (
                                      <div className="overflow-x-auto">
                                        <table className="w-full text-left font-noto text-xs border-collapse">
                                          <thead>
                                            <tr className="border-b border-gray-200 font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                              <th className="py-2.5 pr-3">REQUEST ID</th>
                                              <th className="py-2.5 px-3">DATE</th>
                                              <th className="py-2.5 px-3 text-center">ITEMS</th>
                                              <th className="py-2.5 px-3 text-right">TOTAL</th>
                                              <th className="py-2.5 pl-3 text-right">STATUS</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-100 text-gray-800">
                                            {cust.history.map((req) => (
                                              <tr key={req.id}>
                                                <td className="py-3 pr-3 font-poppins font-bold text-gray-900">
                                                  #{req.id}
                                                </td>
                                                <td className="py-3 px-3 text-gray-500">
                                                  {req.date}
                                                </td>
                                                <td className="py-3 px-3 font-poppins font-semibold text-center text-gray-900">
                                                  {req.itemsCount}
                                                </td>
                                                <td className="py-3 px-3 text-right font-poppins font-bold text-gray-900">
                                                  ₹{req.totalAmount.toLocaleString()}
                                                </td>
                                                <td className="py-3 pl-3 text-right">
                                                  {req.status === 'NEW' && (
                                                    <span className="bg-amber-100/80 text-amber-900 text-[10px] font-poppins font-bold px-2.5 py-0.5 rounded-full">
                                                      NEW
                                                    </span>
                                                  )}
                                                  {req.status === 'REVIEW' && (
                                                    <span className="bg-stone-100 text-stone-700 text-[10px] font-poppins font-bold px-2.5 py-0.5 rounded-full">
                                                      REVIEW
                                                    </span>
                                                  )}
                                                  {req.status === 'CONFIRMED' && (
                                                    <span className="bg-indigo-50 text-indigo-700 text-[10px] font-poppins font-bold px-2.5 py-0.5 rounded-full">
                                                      CONFIRMED
                                                    </span>
                                                  )}
                                                  {req.status === 'COMPLETED' && (
                                                    <span className="bg-black text-white text-[10px] font-poppins font-bold px-2.5 py-0.5 rounded-full">
                                                      COMPLETED
                                                    </span>
                                                  )}
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    )}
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

            {/* Pagination Footer */}
            <div className="p-4 px-6 border-t border-gray-100 flex items-center justify-between font-noto text-xs text-gray-500">
              <span>Showing 1–20 of 486 customers</span>
              <div className="flex items-center gap-2">
                <button className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 font-poppins font-medium hover:bg-stone-50 disabled:opacity-50 transition-colors">
                  Prev
                </button>
                <button className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 font-poppins font-medium hover:bg-stone-50 transition-colors">
                  Next
                </button>
              </div>
            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
