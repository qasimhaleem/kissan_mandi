'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Gavel,
  Camera,
  Handshake,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Product } from '@/lib/types';
import { API_BASE } from '@/lib/api';
import { SHOWCASE_PRODUCTS } from '@/lib/showcaseData';
import ProductCard from '@/components/ui/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/marketplace?limit=3&sort=newest`);
        const data = await res.json();
        if (active && data.success && Array.isArray(data.data?.products) && data.data.products.length > 0) {
          setFeaturedProducts(data.data.products.slice(0, 3));
        } else if (active) {
          setFeaturedProducts(SHOWCASE_PRODUCTS.slice(0, 3));
        }
      } catch {
        if (active) setFeaturedProducts(SHOWCASE_PRODUCTS.slice(0, 3));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  const primaryCtaHref = user
    ? user.role === 'farmer'
      ? '/farmer'
      : '/buyer'
    : '/marketplace#auth';

  const categories = [
    {
      title: 'Grains & Basmati',
      tag: 'Punjab Belt',
      image: '/images/produce-grains.jpg',
      href: '/marketplace?category=Grains',
    },
    {
      title: 'Orchard Fruits',
      tag: 'Multan & Sargodha',
      image: '/images/produce-fruits.jpg',
      href: '/marketplace?category=Fruits',
    },
    {
      title: 'Fresh Vegetables',
      tag: 'Daily Harvests',
      image: '/images/produce-vegetables.jpg',
      href: '/marketplace?category=Vegetables',
    },
    {
      title: 'Bulk Farm Lots',
      tag: 'Direct Loading',
      image: '/images/km-marketplace-harvest.jpg',
      href: '/marketplace',
    },
  ];

  const steps = [
    {
      num: '01',
      icon: Camera,
      title: 'List Harvest',
      desc: 'Snap photos, set volume & reserve price in 60 seconds.',
    },
    {
      num: '02',
      icon: Gavel,
      title: 'Receive Live Bids',
      desc: 'Verified mills & commercial buyers compete directly.',
    },
    {
      num: '03',
      icon: Handshake,
      title: 'Direct Cash Settlement',
      desc: 'Inspect at farm gate. Keep 100% with 0% commission.',
    },
  ];

  return (
    <div className="w-full overflow-hidden">
      {/* 1. AMERICAN EDITORIAL HERO — HIGH-IMPACT PHOTO + MINIMAL COPY */}
      <section className="km-container pt-6 sm:pt-10 pb-14 lg:pb-20">
        <div className="relative rounded-[2rem] overflow-hidden min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] flex items-end shadow-km-lg border border-km-green-900/10 group">
          <Image
            src="/images/km-hero-main.jpg"
            alt="Pakistani farmer inspecting golden wheat harvest at sunrise"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center scale-[1.01] group-hover:scale-[1.03] transition-transform duration-1000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/90 via-[#08150D]/45 to-[#08150D]/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08150D]/80 via-[#08150D]/30 to-transparent" />

          {/* Floating Minimal Top Bar */}
          <div className="absolute top-6 inset-x-6 sm:top-8 sm:inset-x-10 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-medium tracking-wide">
              <span className="w-2 h-2 rounded-full bg-km-green-300 animate-pulse" />
              <span>Pakistan Direct Agri-Exchange</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0A1A10]/70 backdrop-blur-md border border-white/15 text-km-green-300 text-xs font-bold tracking-wider uppercase">
              0% Broker Commission
            </span>
          </div>

          {/* Editorial Bottom-Left Headline & CTAs */}
          <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-6 animate-editorial-up">
              <h1 className="font-heading font-black text-[40px] sm:text-[60px] lg:text-[74px] text-white leading-[1.02] tracking-[-0.03em]">
                Direct from Farm.
                <br />
                <span className="text-km-green-300 font-light italic">Zero Middlemen.</span>
              </h1>
              <p className="text-base sm:text-xl text-white/85 font-light max-w-xl leading-relaxed">
                Pakistan’s modern exchange where growers list harvests and commercial buyers bid live.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/marketplace"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-km-green-300 hover:bg-white text-km-ink font-bold text-sm sm:text-base tracking-wide shadow-km-lg transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
                <Link
                  href={primaryCtaHref}
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white font-semibold text-sm sm:text-base transition-all duration-300 hover:-translate-y-0.5"
                >
                  <span>{user ? 'Open My Workspace' : 'Farmer & Buyer Login'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Minimal Live Trade Card */}
            <div className="hidden lg:block lg:col-span-4 animate-editorial-up animate-delay-200">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 text-white space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.14em] text-km-green-300 font-bold">
                    Live Trade Desk
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-km-green-300/20 text-km-green-200 font-semibold">
                    Verified
                  </span>
                </div>
                <p className="text-3xl font-black tabular-nums tracking-tight">
                  100% Margin
                </p>
                <p className="text-xs text-white/75 leading-relaxed">
                  Direct farm-gate Cash on Delivery across 45+ agricultural districts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MINIMAL IMPACT NUMBERS STRIP */}
      <section className="km-container pb-16 lg:pb-24">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { value: '0%', label: 'Middleman Fee' },
            { value: '45+', label: 'Districts Active' },
            { value: '12K+', label: 'Verified Traders' },
            { value: 'COD', label: 'Direct Settlement' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-3xl border border-km-green-200/70 p-6 sm:p-8 text-center shadow-km-sm hover:shadow-km-md hover:-translate-y-0.5 transition-all duration-300"
            >
              <p className="font-heading font-black text-3xl sm:text-4xl text-km-green-800 tabular-nums tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-medium text-km-ink-muted uppercase tracking-[0.1em] mt-2">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. VISUAL COMMODITY CATEGORIES — PHOTO FIRST */}
      <section className="km-container pb-16 lg:pb-24 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="km-eyebrow">Harvest Categories</span>
            <h2 className="font-heading text-h2 text-km-ink mt-1">
              Sourced straight from the field.
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-km-green-800 hover:text-km-ink group transition-colors"
          >
            <span>Enter Marketplace</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group relative aspect-[4/5] rounded-3xl overflow-hidden shadow-km-md border border-km-green-900/10"
            >
              <Image
                src={cat.image}
                alt={cat.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/85 via-[#08150D]/20 to-transparent" />
              <div className="absolute top-4 start-4">
                <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-km-ink text-[11px] font-bold tracking-wide">
                  {cat.tag}
                </span>
              </div>
              <div className="absolute bottom-5 inset-x-5 flex items-end justify-between gap-2">
                <h3 className="font-heading font-bold text-xl text-white">
                  {cat.title}
                </h3>
                <span className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center group-hover:bg-km-green-300 group-hover:text-km-ink group-hover:border-km-green-300 transition-all duration-300">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. LIVE PRODUCE PREVIEW — PULLS VISITORS TO MARKETPLACE */}
      <section className="py-16 lg:py-24 bg-white border-y border-km-green-200/60">
        <div className="km-container space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="km-eyebrow">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Harvest Preview</span>
              </span>
              <h2 className="font-heading text-h2 text-km-ink mt-1">
                Fresh lots open for bids.
              </h2>
            </div>
            <Link
              href="/marketplace#auth"
              className="km-btn-primary px-7 py-3 text-sm"
            >
              <span>Unlock All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  href="/marketplace#auth"
                  ctaLabel="Login / Sign Up to Bid"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. DUAL ROLE SPOTLIGHT — FARMERS & BUYERS (VISUAL SPLIT) */}
      <section className="km-container py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Farmer Spotlight */}
          <Link
            href="/marketplace?auth=signup&role=farmer#auth"
            className="group relative rounded-[2rem] overflow-hidden min-h-[440px] flex items-end shadow-km-lg"
          >
            <Image
              src="/images/km-farmer-portrait.jpg"
              alt="Pakistani farmer holding freshly harvested produce"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/90 via-[#08150D]/35 to-transparent" />
            <div className="relative z-10 p-8 sm:p-10 space-y-4 w-full">
              <span className="inline-flex px-3.5 py-1 rounded-full bg-km-green-300 text-km-ink text-[11px] font-bold uppercase tracking-wider">
                For Farmers
              </span>
              <h3 className="font-heading font-black text-3xl sm:text-4xl text-white leading-tight">
                List in 60 seconds.
                <br />
                Keep 100%.
              </h3>
              <div className="inline-flex items-center gap-2 text-sm font-bold text-km-green-300 group-hover:text-white transition-colors pt-1">
                <span>Join as Farmer on Marketplace</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </div>
          </Link>

          {/* Buyer Spotlight */}
          <Link
            href="/marketplace?auth=signup&role=buyer#auth"
            className="group relative rounded-[2rem] overflow-hidden min-h-[440px] flex items-end shadow-km-lg"
          >
            <Image
              src="/images/km-direct-trade.jpg"
              alt="Commercial buyer inspecting farm-gate harvest with grower"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/90 via-[#08150D]/35 to-transparent" />
            <div className="relative z-10 p-8 sm:p-10 space-y-4 w-full">
              <span className="inline-flex px-3.5 py-1 rounded-full bg-white text-km-ink text-[11px] font-bold uppercase tracking-wider">
                For Buyers
              </span>
              <h3 className="font-heading font-black text-3xl sm:text-4xl text-white leading-tight">
                Source direct.
                <br />
                Bid live.
              </h3>
              <div className="inline-flex items-center gap-2 text-sm font-bold text-km-green-300 group-hover:text-white transition-colors pt-1">
                <span>Join as Buyer on Marketplace</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 6. HOW IT WORKS — MINIMAL 3-STEP STRIP */}
      <section id="how-it-works" className="km-container pb-16 lg:pb-24">
        <div className="bg-white rounded-[2rem] border border-km-green-200/80 p-8 sm:p-12 lg:p-14 shadow-km-sm space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="km-eyebrow">Simple Flow</span>
              <h2 className="font-heading text-h2 text-km-ink mt-1">
                Three steps to direct trade.
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-km-green-800 bg-km-green-50 px-4 py-2 rounded-full border border-km-green-200">
              <ShieldCheck className="w-4 h-4 text-km-green-700" />
              <span>Photo-Verified · Cash on Delivery</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.num}
                  className="p-6 rounded-3xl bg-km-cream-100/80 border border-km-cream-300/70 space-y-4 hover:border-km-green-400 hover:bg-km-green-50/40 transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-km-green-700 text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-km-ink-subtle">
                      {s.num}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-xl text-km-ink">
                    {s.title}
                  </h3>
                  <p className="text-sm text-km-ink-muted leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FINAL EDITORIAL CONVERSION BANNER */}
      <section className="km-container pb-10">
        <div className="relative rounded-[2rem] overflow-hidden min-h-[340px] flex items-center justify-center text-center shadow-km-lg">
          <Image
            src="/images/km-about-fields.jpg"
            alt="Fertile emerald fields of Pakistan at sunrise"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#08150D]/75 backdrop-blur-[2px]" />

          <div className="relative z-10 max-w-2xl mx-auto px-6 py-14 space-y-6">
            <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight leading-tight">
              Ready to trade without middlemen?
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-km-green-200 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-km-green-300" />
                Free Registration
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-km-green-300" />
                0% Commission
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-km-green-300" />
                Instant Bidding
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/marketplace#auth"
                className="inline-flex items-center gap-2.5 px-9 py-4 rounded-full bg-km-green-300 hover:bg-white text-km-ink font-bold text-base shadow-km-lg transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Go to Marketplace — Login / Sign Up</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
