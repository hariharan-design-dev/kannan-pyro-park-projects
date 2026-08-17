'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Package, 
  Users, 
  Settings, 
  Plus, 
  HelpCircle, 
  LogOut,
  Tag 
} from 'lucide-react';

interface AdminSidebarProps {
  activeTab?: 'dashboard' | 'requests' | 'products' | 'inventory' | 'categories' | 'customers' | 'settings' | 'none';
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab = 'none',
}) => {
  const pathname = usePathname();

  // Precise route-matching logic without collisions
  const isDashboard = pathname.startsWith('/admin/dashboard') || pathname === '/admin';
  const isRequests = pathname.startsWith('/admin/requests');
  const isInventory = pathname.startsWith('/admin/inventory');
  const isCustomers = pathname.startsWith('/admin/customers');
  const isSettings = pathname.startsWith('/admin/settings');
  const isAddProduct = pathname === '/admin/products/new' || pathname.startsWith('/admin/products/new');

  return (
    <aside className="bg-black text-white w-64 min-h-screen flex flex-col justify-between p-6 select-none shrink-0">
      
      {/* Top Section: Brand & Navigation Links */}
      <div className="space-y-8">
        
        {/* Brand Logo & Subtitle */}
        <div className="space-y-1">
          <Link href="/admin/dashboard" className="block">
            <h1 className="font-serif text-2xl font-bold text-white tracking-tight leading-tight">
              Kanna Pyro <br />
              Parks
            </h1>
          </Link>
          <span className="font-poppins text-[10px] font-bold text-gray-400 uppercase tracking-widest block pt-0.5">
            ADMIN PANEL
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5 font-poppins text-xs font-semibold">
          
          <Link
            href="/admin/dashboard"
            className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-colors ${
              isDashboard
                ? 'bg-[#141414] text-amber-400 border-r-2 border-amber-400 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-stone-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/admin/requests"
            className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-colors ${
              isRequests
                ? 'bg-[#141414] text-amber-400 border-r-2 border-amber-400 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-stone-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Orders</span>
          </Link>

          <Link
            href="/admin/inventory"
            className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-colors ${
              isInventory
                ? 'bg-[#141414] text-amber-400 border-r-2 border-amber-400 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-stone-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory</span>
          </Link>

          <Link
            href="/admin/customers"
            className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-colors ${
              isCustomers
                ? 'bg-[#141414] text-amber-400 border-r-2 border-amber-400 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-stone-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Customers</span>
          </Link>

          <Link
            href="/admin/settings"
            className={`flex items-center gap-3 px-3.5 py-3 rounded-lg transition-colors ${
              isSettings
                ? 'bg-[#141414] text-amber-400 border-r-2 border-amber-400 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-stone-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Link>

        </nav>

      </div>

      {/* Bottom Section: Highlighted Add Product CTA & Help/Logout */}
      <div className="space-y-4 pt-6 border-t border-stone-800">
        
        {/* Sole Action CTA: Add Product */}
        <Link
          href="/admin/products/new"
          className={`w-full font-poppins font-bold text-xs py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all ${
            isAddProduct
              ? 'bg-[#F7D370] text-black ring-2 ring-amber-400 shadow-md font-extrabold'
              : 'bg-[#F7D370] hover:bg-[#D4A338] text-black'
          }`}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Product</span>
        </Link>

        <div className="space-y-2 pt-2 font-poppins text-xs font-medium text-gray-400">
          <Link href="/admin/settings" className="flex items-center gap-2.5 hover:text-white transition-colors py-1">
            <HelpCircle className="w-4 h-4" />
            <span>Support</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              const { logoutUser } = await import('@/lib/auth');
              await logoutUser();
              window.location.href = '/admin/login';
            }}
            className="flex items-center gap-2.5 hover:text-white transition-colors py-1 w-full text-left"
          >
            <LogOut className="w-4 h-4 text-gray-400" />
            <span>Logout</span>
          </button>
        </div>

      </div>

    </aside>
  );
};
