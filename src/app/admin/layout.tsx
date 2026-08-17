import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kanna Pyro Park — Admin Panel',
  description: 'Admin management panel for Kanna Pyro Park.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout-root min-h-screen bg-[#FAF8F6] text-gray-900 font-noto">
      {children}
    </div>
  );
}
