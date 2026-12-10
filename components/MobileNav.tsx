'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Home, Store, Phone, Tractor, ShoppingCart } from 'lucide-react';

export default function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <nav
      aria-label="Mobile quick actions"
      className="sm:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-km-green-200 shadow-km-lg z-50 h-16 flex items-center justify-around px-2"
    >
      <Link
        href="/"
        className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl transition-colors ${
          pathname === '/'
            ? 'text-km-green-800 font-bold bg-km-green-50'
            : 'text-km-ink-muted'
        }`}
      >
        <Home className="w-5 h-5 mb-0.5" />
        <span className="text-[11px]">Home</span>
      </Link>

      <Link
        href="/marketplace"
        className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl transition-colors ${
          pathname === '/marketplace'
            ? 'text-km-green-800 font-bold bg-km-green-50'
            : 'text-km-ink-muted'
        }`}
      >
        <Store className="w-5 h-5 mb-0.5" />
        <span className="text-[11px]">Market</span>
      </Link>

      {user.role === 'farmer' ? (
        <Link
          href="/farmer"
          className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl transition-colors ${
            pathname?.startsWith('/farmer')
              ? 'text-km-green-800 font-bold bg-km-green-50'
              : 'text-km-ink-muted'
          }`}
        >
          <Tractor className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Farmer</span>
        </Link>
      ) : (
        <Link
          href="/buyer"
          className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl transition-colors ${
            pathname?.startsWith('/buyer')
              ? 'text-km-green-800 font-bold bg-km-green-50'
              : 'text-km-ink-muted'
          }`}
        >
          <ShoppingCart className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Bid Desk</span>
        </Link>
      )}

      <Link
        href="/about"
        className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl transition-colors ${
          pathname === '/about'
            ? 'text-km-green-800 font-bold bg-km-green-50'
            : 'text-km-ink-muted'
        }`}
      >
        <Phone className="w-5 h-5 mb-0.5" />
        <span className="text-[11px]">About</span>
      </Link>
    </nav>
  );
}
