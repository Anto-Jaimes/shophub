import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ShopHub — Tech Store (Next.js + NestJS)',
  description: 'Full-stack e-commerce storefront built with Next.js App Router and NestJS.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
