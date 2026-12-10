import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import Navbar from '@/components/Navbar';
import MobileNav from '@/components/MobileNav';
import Footer from '@/components/Footer';
import NavigationProgress from '@/components/NavigationProgress';

export const metadata: Metadata = {
  metadataBase: new URL('https://kissanmandi-tawny.vercel.app'),
  title: 'KissanMandi — Direct Agricultural Marketplace for Pakistan',
  description:
    'Connect directly with Pakistani farmers and verified commercial buyers. List fresh produce, receive competitive bids, and trade transparently with 0% middleman commission.',
  keywords: [
    'Pakistan Agriculture',
    'Kissan Mandi',
    'Direct Farm Trade',
    'Basmati Rice',
    'Chaunsa Mangoes',
    'Wheat Bidding',
    'Lahore Mandi Rates',
    'Punjab Agri Exchange',
    'Multan Agriculture',
  ],
  authors: [{ name: 'KissanMandi Technologies Ltd' }],
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: 'KissanMandi — Pakistan’s Direct Agri-Trading Exchange',
    description:
      'Trade farm produce without the middlemen. Transparent real-time auctions, photo-verified harvest batches, and 0% broker deductions.',
    url: 'https://kissanmandi-tawny.vercel.app',
    siteName: 'KissanMandi Pakistan',
    locale: 'en_PK',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KissanMandi — Pakistan’s Direct Agri-Trading Exchange',
    description:
      'Connect directly with Pakistani growers and verified commercial buyers with 0% middleman fees.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;600;700&family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,300;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-km-cream-100 text-km-ink font-sans antialiased flex flex-col pb-16 sm:pb-0 selection:bg-km-green-200 selection:text-km-ink">
        <Providers>
          <NavigationProgress />
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}
