import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kanna Fire Works — Premium Fireworks Platform',
  description: 'Premium Sivakasi fireworks product discovery and request platform.',
  keywords: ['Kanna Fire Works', 'Sivakasi Crackers', 'Fireworks India', 'Diwali Crackers', 'Kannan Pyro Park'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-light text-brand-dark flex flex-col font-noto">
        {children}
      </body>
    </html>
  );
}
