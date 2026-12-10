'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import GoogleTranslate from './GoogleTranslate';
import {
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  ArrowRight,
  User as UserIcon,
  Store,
  Tractor,
} from 'lucide-react';

export default function Navbar() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isFarmerDashboard = pathname?.startsWith('/farmer');
  const isBuyerDashboard = pathname?.startsWith('/buyer');
  const isDashboardRoute = isFarmerDashboard || isBuyerDashboard;

  // Strictly ONLY the 3 public pages shown in the header for first-time visitors
  const publicNavLinks = [
    { href: '/', label: 'Home' },
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/about', label: 'About & Contact' },
  ];

  // Clean Minimal Dashboard Header for Farmer Admin & Buyer Workspace
  if (isDashboardRoute) {
    const roleLabel = isFarmerDashboard ? 'Farmer Studio' : 'Buyer Desk';
    const RoleIcon = isFarmerDashboard ? Tractor : Store;

    return (
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xl border-b border-km-green-200/80 shadow-km-sm transition-all duration-300">
        <div className="km-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 flex-shrink-0 group"
              aria-label="KissanMandi Home"
            >
              <Image
                src="/logo-mark.png"
                alt="KissanMandi"
                width={32}
                height={32}
                className="w-8 h-8 object-contain transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <span className="font-heading font-black text-[17px] text-km-ink tracking-tight">
                KISSAN <span className="text-km-green-700">MANDI</span>
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-km-green-100 text-km-green-800">
              <RoleIcon className="w-3.5 h-3.5" />
              <span>{roleLabel}</span>
            </span>

            <nav
              aria-label="Workspace navigation"
              className="hidden lg:flex items-center gap-1 pl-3 border-l border-km-green-200/70"
            >
              {publicNavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-km-ink-muted hover:text-km-ink hover:bg-km-cream-100 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <GoogleTranslate />

            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-km-cream-100 border border-km-cream-300/80 text-xs font-medium text-km-ink">
                <UserIcon className="w-3.5 h-3.5 text-km-green-700" />
                <span className="truncate max-w-[130px]">{user.name}</span>
              </div>
            )}

            <button
              type="button"
              onClick={logout}
              aria-label={t('logout')}
              title={t('logout')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-km-green-200 bg-white hover:bg-km-cream-100 text-xs font-semibold text-km-ink transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-km-green-700" />
              <span className="hidden sm:inline">{t('logout')}</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  const getPortalHref = () => {
    if (!user) return '/marketplace#auth';
    if (user.role === 'farmer') return '/farmer';
    return '/buyer';
  };

  const getPortalLabel = () => {
    if (!user) return 'Marketplace Access';
    if (user.role === 'farmer') return 'Farmer Studio';
    return 'Buyer Portal';
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        className={`transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-km-sm border-b border-km-green-200/70'
            : 'bg-km-cream-100/85 backdrop-blur-md border-b border-km-cream-300/60'
        }`}
      >
        <div className="km-container h-[72px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 flex-shrink-0 group"
            aria-label="KissanMandi Home"
          >
            <Image
              src="/logo.png"
              alt="KissanMandi — Direct Agricultural Marketplace"
              width={185}
              height={36}
              className="h-8 sm:h-9 w-auto object-contain transition-opacity duration-300 group-hover:opacity-85"
              priority
            />
          </Link>

          {/* Desktop Navigation — Strictly 3 Public Pages */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1.5 bg-white/80 px-2 py-1.5 rounded-full border border-km-green-200/70 shadow-km-sm"
          >
            {publicNavLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-5 py-2 rounded-full text-[14px] font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-km-ink text-white shadow-km-sm'
                      : 'text-km-ink-muted hover:text-km-ink hover:bg-km-cream-100'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2.5">
            <GoogleTranslate />

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={getPortalHref()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-km-green-700 hover:bg-km-green-800 text-white text-xs font-semibold shadow-km-sm transition-all duration-300 active:scale-[0.98]"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>{getPortalLabel()}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t('logout')}
                  title={t('logout')}
                  className="p-2 rounded-full border border-km-green-200 bg-white hover:bg-km-cream-100 text-km-ink-muted hover:text-km-ink transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/marketplace#auth"
                className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-km-ink hover:bg-km-green-800 text-white text-xs font-semibold tracking-wide shadow-km-sm hover:shadow-km-md transition-all duration-300 active:scale-[0.98]"
              >
                <span>Enter Marketplace</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-full border border-km-green-200 bg-white text-km-ink hover:bg-km-cream-100 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-b border-km-green-200 shadow-km-lg animate-fade-up">
          <div className="km-container py-5 space-y-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {publicNavLinks.map((link) => {
                const isActive =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname?.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-km-ink text-white'
                        : 'text-km-ink-muted hover:bg-km-cream-100 hover:text-km-ink'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-km-green-100">
              {user ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={getPortalHref()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-km-green-700 text-white text-sm font-semibold"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{getPortalLabel()}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-km-green-200 bg-white text-km-ink text-sm font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/marketplace#auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-km-ink text-white text-sm font-semibold"
                >
                  <span>Login / Sign Up on Marketplace</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
