import type { Metadata, Viewport } from 'next';
import './globals.css';
import './more.css';

export const metadata: Metadata = {
  title: 'TRIGGER X — Billboard Design & Installation',
  description: 'Billboard design and installation across Dhaka, Bangladesh.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="txi" style={{ background: '#050505' }} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
