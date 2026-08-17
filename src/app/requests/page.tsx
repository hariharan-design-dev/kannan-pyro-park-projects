'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CustomerHeader } from '@/components/layout/customer-header';
import { Search, ChevronDown, ChevronUp, Package, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export interface RequestedProduct {
  id: string;
  name: string;
  quantity: number;
  submittedPrice: number;
  image: string;
}

export interface CustomerRequest {
  id: string;
  requestId: string;
  submittedDate: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'CONTACTED' | 'CONFIRMED' | 'COMPLETED';
  statusLabel: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  requestNotes?: string;
  products: RequestedProduct[];
  totalProductsCount: number;
  totalUnitsCount: number;
  estimatedValue: number;
}

const timelineSteps = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'CONTACTED', label: 'Kanna Contacted' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'COMPLETED', label: 'Completed' },
];

export default function CustomerMyRequestsPage() {
  const router = useRouter();

  const [customerRequests, setCustomerRequests] = useState<CustomerRequest[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    async function init() {
      if (typeof window !== 'undefined') {
        const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
        if (!isLoggedIn) {
          router.push('/login?returnTo=/requests');
          return;
        }
      }

      try {
        const { fetchCustomerOrders } = await import('@/lib/requests-service');
        const dbOrders = await fetchCustomerOrders();
        if (dbOrders) {
          const mapped: CustomerRequest[] = dbOrders.map((o) => ({
            id: o.id,
            requestId: `#${o.requestId}`,
            submittedDate: o.submittedDate,
            status: (o.status as any) || 'SUBMITTED',
            statusLabel: o.statusLabel.toUpperCase(),
            customerName: o.customerName,
            customerPhone: o.customerMobile,
            customerEmail: o.customerEmail,
            customerAddress: o.customerAddress,
            requestNotes: o.customerNote,
            products: o.items.map((i) => ({
              id: i.id,
              name: i.productName,
              quantity: i.quantity,
              submittedPrice: i.unitPrice,
              image: i.image || '/assets/prod-flower-pots-big.jpg',
            })),
            totalProductsCount: o.totalProductsCount,
            totalUnitsCount: o.totalUnitsCount,
            estimatedValue: o.estimatedTotal,
          }));
          setCustomerRequests(mapped);
        } else {
          setCustomerRequests([]);
        }
      } catch (err) {
        console.error('Failed to fetch customer orders from DB:', err);
        setCustomerRequests([]);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [router]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Track expanded details state per request ID
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleExpandCard = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredRequests = useMemo(() => {
    return customerRequests.filter((req) => {
      const matchesSearch =
        searchQuery === '' ||
        req.requestId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.products.some((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === 'ALL' || req.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customerRequests, searchQuery, statusFilter]);

  const getStepState = (reqStatus: string, stepKey: string) => {
    const order = ['SUBMITTED', 'UNDER_REVIEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED'];
    const currentIdx = order.indexOf(reqStatus);
    const stepIdx = order.indexOf(stepKey);

    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-noto select-none">
      {/* Logged-In Customer Header */}
      <CustomerHeader activeTab="requests" requestCount={customerRequests.length} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Page Title & Count Pill */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
              My Orders
            </h1>
            <p className="font-noto text-xs sm:text-sm text-gray-500 font-light max-w-2xl leading-relaxed">
              Track the orders you've submitted to Kanna. Review status updates, estimated values, and finalize your celebratory selections.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-stone-100 px-4 py-2 rounded-full text-xs font-poppins font-medium text-gray-600 border border-stone-200/60 shrink-0">
            <span>{customerRequests.length} Active Orders</span>
          </div>
        </div>

        {/* Search Bar & Status Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID..."
              className="w-full bg-[#FAF8F6] border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-xs sm:text-sm font-noto text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#8C7318] focus:ring-1 focus:ring-[#8C7318]/30 transition-all"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-2 font-poppins text-xs">
            <span className="text-gray-400 font-medium uppercase tracking-wider text-[10px]">
              FILTER BY STATUS:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#FAF8F6] border border-gray-200 rounded-lg px-3 py-2.5 font-poppins font-semibold text-gray-800 focus:outline-none focus:border-[#8C7318]"
            >
              <option value="ALL">All Orders</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {/* Requests Cards List */}
        <div className="space-y-6">
          {filteredRequests.length === 0 ? (
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-12 text-center space-y-3">
              <Package className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="font-serif font-bold text-lg text-gray-800">No orders found</p>
              <p className="font-noto text-xs text-gray-500">
                You haven't submitted any orders matching your filters yet.
              </p>
              <Link
                href="/products"
                className="inline-block mt-2 bg-[#8C7318] text-white font-poppins text-xs px-5 py-2.5 rounded-lg font-semibold shadow-xs"
              >
                Explore Products →
              </Link>
            </div>
          ) : (
            filteredRequests.map((req) => {
              const isExpanded = !!expandedCards[req.id];

              return (
                <div
                  key={req.id}
                  className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 space-y-6 shadow-2xs hover:shadow-xs transition-shadow"
                >
                  {/* Card Header: Request ID + Date + Status Badge */}
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-poppins text-base font-bold text-gray-900 tracking-tight">
                        {req.requestId}
                      </span>
                      <span className="text-gray-400 font-noto text-xs">•</span>
                      <span className="font-noto text-xs text-gray-500 font-light">
                        {req.submittedDate}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div
                      className={`px-3 py-1 rounded-full text-[11px] font-poppins font-bold flex items-center gap-1.5 ${
                        req.status === 'UNDER_REVIEW'
                          ? 'bg-amber-100/80 text-amber-800'
                          : req.status === 'CONFIRMED'
                          ? 'bg-emerald-100/80 text-emerald-800'
                          : 'bg-stone-100 text-gray-700 border border-stone-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          req.status === 'UNDER_REVIEW'
                            ? 'bg-amber-600'
                            : req.status === 'CONFIRMED'
                            ? 'bg-emerald-600'
                            : 'bg-gray-500'
                        }`}
                      />
                      <span>{req.statusLabel}</span>
                    </div>
                  </div>

                  {/* Requested Products Thumbnails Row */}
                  <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
                    {req.products.slice(0, 2).map((p) => (
                      <div
                        key={p.id}
                        className="bg-stone-100 p-2 rounded-xl border border-stone-200/80 flex items-center gap-3 shrink-0"
                      >
                        <div className="relative w-10 h-10 bg-white rounded-lg overflow-hidden shrink-0">
                          <Image src={p.image} alt={p.name} fill className="object-cover p-0.5" />
                        </div>
                        <div className="text-xs font-noto pr-2">
                          <p className="font-semibold text-gray-900 line-clamp-1">{p.name}</p>
                          <p className="text-gray-400 text-[11px]">Qty: {p.quantity}</p>
                        </div>
                      </div>
                    ))}

                    {req.products.length > 2 && (
                      <div className="bg-stone-100 px-3 py-3 rounded-xl border border-stone-200/80 font-poppins text-xs font-bold text-gray-600 shrink-0">
                        +{req.products.length - 2}
                      </div>
                    )}
                  </div>

                  {/* Status Progression Timeline (5 Steps) */}
                  <div className="py-2">
                    <div className="relative flex items-center justify-between">
                      {/* Background Connecting Line */}
                      <div className="absolute left-3 right-3 top-2 h-0.5 bg-gray-200 z-0" />

                      {timelineSteps.map((step) => {
                        const state = getStepState(req.status, step.key);
                        return (
                          <div
                            key={step.key}
                            className="relative z-10 flex flex-col items-center gap-2 text-center"
                          >
                            <div
                              className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                                state === 'completed'
                                  ? 'bg-[#0B132B]'
                                  : state === 'active'
                                  ? 'bg-[#786912] ring-4 ring-[#786912]/20'
                                  : 'bg-stone-200 border-2 border-white'
                              }`}
                            />
                            <span
                              className={`font-poppins text-[10px] font-semibold whitespace-nowrap ${
                                state === 'active'
                                  ? 'text-[#786912] font-bold'
                                  : state === 'completed'
                                  ? 'text-gray-900'
                                  : 'text-gray-400'
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expanded 2-Column Details Panel */}
                  {isExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {/* CUSTOMER DETAILS Box */}
                      <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-5 space-y-2">
                        <span className="font-poppins text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                          CUSTOMER DETAILS
                        </span>
                        <div className="font-noto text-xs text-gray-700 space-y-1">
                          <p className="font-bold text-gray-900 text-sm">{req.customerName}</p>
                          <p className="text-gray-500">{req.customerPhone}</p>
                          <p className="text-gray-500">{req.customerEmail}</p>
                          <p className="text-gray-600 pt-1 leading-relaxed">{req.customerAddress}</p>
                        </div>
                      </div>

                      {/* ORDER NOTES Box */}
                      <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-5 space-y-2">
                        <span className="font-poppins text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                          ORDER NOTES
                        </span>
                        <p className="font-noto italic text-xs text-gray-600 leading-relaxed">
                          {req.requestNotes || '“No special order notes provided for this order.”'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Card Footer Line: Total Items + Estimated Value + Action Toggle */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-8">
                      <div>
                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          TOTAL ITEMS
                        </span>
                        <p className="font-serif text-lg font-bold text-gray-900">
                          {req.totalProductsCount} Products{' '}
                          <span className="font-noto text-xs font-normal text-gray-400">
                            ({req.totalUnitsCount} units)
                          </span>
                        </p>
                      </div>

                      <div>
                        <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          ESTIMATED VALUE
                        </span>
                        <p className="font-serif text-xl font-bold text-gray-900">
                          ₹{req.estimatedValue.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* View Details / Close Details Button */}
                    <button
                      onClick={() => toggleExpandCard(req.id)}
                      className="bg-white border border-gray-300 hover:border-gray-400 text-gray-800 font-poppins text-xs font-semibold px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 self-start sm:self-auto"
                    >
                      <span>{isExpanded ? 'Close Details' : 'View Details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                      )}
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>

      </main>
    </div>
  );
}
