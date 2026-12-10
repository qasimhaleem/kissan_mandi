'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { locale, setLocale } = useLanguage();
  const isUrdu = locale === 'ur';
  const pathname = usePathname();

  const isDashboardRoute =
    pathname?.startsWith('/farmer') || pathname?.startsWith('/buyer');

  if (isDashboardRoute) {
    return null;
  }

  const handleSwitchLanguage = (lang: 'en' | 'ur') => {
    setLocale(lang);
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    if (lang === 'en') {
      document.cookie = 'googtrans=/en/en; path=/;';
      document.cookie = `googtrans=/en/en; path=/; domain=${hostname};`;
    } else {
      document.cookie = `googtrans=/en/${lang}; path=/;`;
      document.cookie = `googtrans=/en/${lang}; path=/; domain=${hostname};`;
    }
    const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (select) {
      select.value = lang;
      select.dispatchEvent(new Event('change'));
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <footer className="mt-20 bg-[#0B1910] text-neutral-300 border-t border-[#183322]">
      <div className="km-container py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-flex items-center group">
              <Image
                src="/logo-white.png"
                alt="KissanMandi — Direct Agricultural Marketplace"
                width={190}
                height={36}
                className="h-8 sm:h-9 w-auto object-contain group-hover:opacity-90 transition-opacity"
              />
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Pakistan’s direct farm-to-buyer agricultural exchange. Transparent digital bidding, photo-verified harvests, and 0% middleman commission.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#122619] border border-[#1E432C] text-xs font-medium text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Direct Farm-Gate COD Exchange</span>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.14em]">
              Navigate
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-neutral-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/marketplace" className="text-neutral-400 hover:text-white transition-colors">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-neutral-400 hover:text-white transition-colors">
                  About & Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Access & Legal Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.14em]">
              Access & Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/marketplace?auth=signup&role=farmer#auth"
                  className="text-neutral-400 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Farmer Sign Up</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/marketplace?auth=signup&role=buyer#auth"
                  className="text-neutral-400 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Buyer Sign Up</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-km-green-300 hover:text-white transition-colors inline-flex items-center gap-1.5 font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Terms & Privacy</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Regional Helpline */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-[0.14em]">
              Regional Support
            </h3>
            <ul className="space-y-3 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-km-green-300 flex-shrink-0 mt-0.5" />
                <span>Lahore · Multan · Faisalabad · Mardan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-km-green-300 flex-shrink-0" />
                <a
                  href="tel:0800547726"
                  className="font-bold text-white tabular-nums hover:text-km-green-300 transition-colors"
                >
                  0800-KISSAN (547726)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-km-green-300 flex-shrink-0" />
                <a
                  href="mailto:support@kissanmandi.pk"
                  className="hover:text-white transition-colors"
                >
                  support@kissanmandi.pk
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Language Strip */}
      <div className="border-t border-[#183322] bg-[#07110B]">
        <div className="km-container py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <p className="text-neutral-400">
              © {new Date().getFullYear()} KissanMandi Pakistan Technologies Ltd.
            </p>
            <span className="hidden sm:inline text-neutral-700" aria-hidden="true">•</span>
            <Link
              href="/terms"
              className="text-neutral-400 hover:text-km-green-300 transition-colors underline underline-offset-4"
            >
              Terms of Service & Privacy Policy (Pak-Agri Judiciary)
            </Link>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-full bg-[#122619] border border-[#1E432C]">
            <button
              type="button"
              onClick={() => handleSwitchLanguage('en')}
              aria-pressed={!isUrdu}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                !isUrdu
                  ? 'bg-km-green-300 text-[#0A160E] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLanguage('ur')}
              aria-pressed={isUrdu}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                isUrdu
                  ? 'bg-km-green-300 text-[#0A160E] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              اردو
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
