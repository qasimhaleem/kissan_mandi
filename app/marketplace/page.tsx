'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Lock,
  ArrowRight,
  UserCheck,
  ShoppingCart,
  MapPin,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Search,
} from 'lucide-react';
import { Product } from '@/lib/types';
import { API_BASE } from '@/lib/api';
import { SHOWCASE_PRODUCTS } from '@/lib/showcaseData';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/ui/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

const PAKISTAN_DISTRICTS = [
  'Lahore',
  'Mardan',
  'Faisalabad',
  'Rawalpindi',
  'Multan',
  'Gujranwala',
  'Sargodha',
  'Bahawalpur',
  'Sahiwal',
  'Sheikhupura',
  'Jhang',
  'Rahim Yar Khan',
  'Kasur',
  'Okara',
  'Pakpattan',
  'Vehari',
  'Khanewal',
  'Muzaffargarh',
  'Dera Ghazi Khan',
  'Bahawalnagar',
  'Peshawar',
  'Swat',
  'Hyderabad',
  'Sukkur',
  'Quetta',
];

const CATEGORIES = ['All', 'Grains', 'Fruits', 'Vegetables', 'Pulses', 'Cotton', 'Sugarcane'];

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, login, register, verifyOtp } = useAuth();

  const initialAuthMode = searchParams?.get('auth') === 'login' ? 'login' : 'signup';
  const initialRole = searchParams?.get('role') === 'buyer' ? 'buyer' : 'farmer';
  const initialCategory = searchParams?.get('category') || 'All';

  // Marketplace preview products
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [gateNotice, setGateNotice] = useState('');

  // Integrated Auth Hub state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialAuthMode);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Login fields
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [resetPhone, setResetPhone] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'submit'>('request');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Signup fields
  const [signupStep, setSignupStep] = useState<'form' | 'verify'>('form');
  const [role, setRole] = useState<'farmer' | 'buyer'>(initialRole);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [district, setDistrict] = useState('Lahore');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 31.5204,
    lng: 74.3587,
  });
  const [locating, setLocating] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [otpCode, setOtpCode] = useState('');
  const [mockOtp, setMockOtp] = useState<string | null>(null);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  useEffect(() => {
    const authParam = searchParams?.get('auth');
    if (authParam === 'login') setAuthMode('login');
    else if (authParam === 'signup') setAuthMode('signup');

    const roleParam = searchParams?.get('role');
    if (roleParam === 'farmer' || roleParam === 'buyer') setRole(roleParam);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);
        const params = new URLSearchParams();
        if (selectedCategory !== 'All') params.append('category', selectedCategory);
        if (user && searchQuery.trim()) params.append('search', searchQuery.trim());
        params.append('limit', user ? '18' : '6');
        params.append('sort', 'newest');

        const res = await fetch(`${API_BASE}/marketplace?${params.toString()}`);
        const data = await res.json();

        if (active && data.success && Array.isArray(data.data?.products) && data.data.products.length > 0) {
          setProducts(data.data.products);
          setTotalCount(data.data.pagination?.total || data.data.products.length);
        } else if (active) {
          const filtered =
            selectedCategory === 'All'
              ? SHOWCASE_PRODUCTS
              : SHOWCASE_PRODUCTS.filter(
                  (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
                );
          setProducts(filtered.length > 0 ? filtered : SHOWCASE_PRODUCTS);
          setTotalCount(24);
        }
      } catch {
        if (active) {
          setProducts(SHOWCASE_PRODUCTS);
          setTotalCount(24);
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [selectedCategory, user, searchQuery]);

  const scrollToAuth = (mode: 'login' | 'signup', targetRole?: 'farmer' | 'buyer', notice?: string) => {
    setAuthMode(mode);
    if (targetRole) setRole(targetRole);
    if (notice) setGateNotice(notice);
    setAuthError('');
    const el = document.getElementById('auth');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleProductAction = () => {
    if (!user) {
      scrollToAuth(
        'signup',
        'buyer',
        'Sign in or create a free account below to view all products, inspect farmer details, and place bids.'
      );
      return;
    }
    router.push(user.role === 'farmer' ? '/farmer' : '/buyer');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!loginId.trim() || !loginPassword) {
      setAuthError('Please enter your phone/email and password.');
      return;
    }
    setAuthLoading(true);
    const res = await login(loginId.trim(), loginPassword);
    setAuthLoading(false);
    if (!res.success) {
      setAuthError(res.message || 'Invalid credentials.');
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!resetPhone.trim()) {
      setAuthError('Enter your registered phone number.');
      return;
    }
    setResetLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: resetPhone.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || data.message || 'Could not initiate reset.');
      }
      setResetToken(data.mockResetToken || '');
      setResetStep('submit');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleExecuteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setResetLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || data.message || 'Reset failed.');
      }
      setResetSuccess('Password updated! You can now log in.');
      setShowForgot(false);
      setLoginPassword('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleAutoLocation = () => {
    if ('geolocation' in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocating(false);
        },
        () => {
          setLocating(false);
        }
      );
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!name.trim() || !phone.trim() || !password) {
      setAuthError('Full name, phone number, and password are required.');
      return;
    }
    if (!agreedToTerms) {
      setAuthError('Please agree to the Terms of Service & Privacy Policy to continue.');
      return;
    }

    setAuthLoading(true);
    const res = await register({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      password,
      role,
      district,
      coordinates: coords,
    });
    setAuthLoading(false);

    if (!res.success) {
      setAuthError(res.message || 'Registration failed.');
      return;
    }

    if (res.mockOtp) {
      setMockOtp(res.mockOtp);
      setOtpCode(res.mockOtp);
      setSignupStep('verify');
    } else {
      router.push(role === 'farmer' ? '/farmer' : '/buyer');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setVerifyingOtp(true);
    const res = await verifyOtp(phone.trim(), otpCode.trim());
    setVerifyingOtp(false);
    if (!res.success) {
      setAuthError(res.message || 'Verification failed.');
      return;
    }
    router.push(role === 'farmer' ? '/farmer' : '/buyer');
  };

  const visibleProducts = user ? products : products.slice(0, 4);

  return (
    <div className="w-full pb-16">
      {/* 1. MARKETPLACE VISUAL HERO */}
      <section className="km-container pt-6 sm:pt-10 pb-10">
        <div className="relative rounded-[2rem] overflow-hidden min-h-[280px] sm:min-h-[340px] flex items-end shadow-km-lg">
          <Image
            src="/images/km-marketplace-harvest.jpg"
            alt="Freshly harvested Pakistani produce ready for direct farm-gate bidding"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/90 via-[#08150D]/55 to-[#08150D]/20" />

          <div className="relative z-10 w-full p-7 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-km-green-300/20 backdrop-blur-md border border-km-green-300/40 text-km-green-200 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Direct Mandi Exchange</span>
              </span>
              <h1 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-tight leading-[1.08]">
                Verified Harvest Marketplace
              </h1>
              <p className="text-sm sm:text-base text-white/80 font-light">
                {user
                  ? `Welcome back, ${user.name}. Browse active lots or jump straight into your ${user.role === 'farmer' ? 'Farmer Studio' : 'Buyer Bidding Desk'}.`
                  : 'Preview live farm harvests below. Sign in or create a free Farmer or Buyer account to unlock the complete catalog and bid.'}
              </p>
            </div>

            {user ? (
              <Link
                href={user.role === 'farmer' ? '/farmer' : '/buyer'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-km-green-300 hover:bg-white text-km-ink font-bold text-sm shadow-km-md transition-all self-start lg:self-auto"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>
                  Open {user.role === 'farmer' ? 'Farmer Studio' : 'Buyer Bidding Desk'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => scrollToAuth('login')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-sm font-semibold transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAuth('signup')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-km-green-300 hover:bg-white text-km-ink text-sm font-bold shadow-km-md transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up Free</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. PRODUCT PREVIEW / CATALOG SECTION */}
      <section className="km-container pb-16 space-y-8">
        {/* Category Bar + Optional Search for Logged-In Users */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-km-ink text-white shadow-km-sm'
                    : 'bg-white border border-km-green-200/80 text-km-ink-muted hover:text-km-ink hover:border-km-green-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {user ? (
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-km-ink-subtle absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crops or district..."
                className="km-input ps-10 py-2 text-sm rounded-full"
              />
            </div>
          ) : (
            <span className="text-xs font-bold text-km-green-800 bg-km-green-100 px-3.5 py-1.5 rounded-full self-start md:self-auto">
              Showing {visibleProducts.length} preview lots of {Math.max(totalCount, 12)}+ live harvests
            </span>
          )}
        </div>

        {/* Product Grid */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                ctaLabel={user ? (user.role === 'buyer' ? 'Bid in Buyer Desk' : 'Manage in Studio') : 'Login to View & Bid'}
                onAction={handleProductAction}
              />
            ))}
          </div>
        )}

        {/* AUTH-GATED UNLOCK WALL FOR GUESTS */}
        {!user && (
          <div className="relative rounded-[2rem] overflow-hidden border-2 border-km-green-300 bg-[#0B1910] text-white p-8 sm:p-12 shadow-km-lg">
            <div className="absolute inset-0 opacity-20">
              <Image
                src="/images/km-hero-main.jpg"
                alt=""
                fill
                sizes="100vw"
                className="object-cover blur-sm"
              />
            </div>
            <div className="relative z-10 max-w-2xl mx-auto text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-km-green-300/20 border border-km-green-300/40 text-km-green-300 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="font-heading font-black text-2xl sm:text-4xl text-white tracking-tight">
                Unlock All Products & Live Bidding
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 font-light">
                Login or sign up free below to browse every verified farm listing across Pakistan, filter by district & price, list harvests as a Farmer, or place live bids as a Buyer.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToAuth('signup', 'buyer')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-km-green-300 hover:bg-white text-km-ink font-bold text-sm transition-all"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Join as Buyer</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAuth('signup', 'farmer')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-sm transition-all"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Join as Farmer</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. INTEGRATED FARMER & BUYER LOGIN / SIGNUP HUB */}
      {!user && (
        <section id="auth" className="km-container scroll-mt-24">
          <div className="max-w-5xl mx-auto bg-white rounded-[2rem] border border-km-green-200/90 shadow-km-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Editorial Visual Side Panel */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-[620px] bg-km-green-900 flex items-end">
              <Image
                src="/images/km-direct-trade.jpg"
                alt="Direct agricultural exchange between Pakistani farmer and commercial buyer"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08150D]/95 via-[#08150D]/45 to-transparent" />
              <div className="relative z-10 p-8 space-y-4 text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-km-green-300/20 border border-km-green-300/40 text-km-green-200 text-[11px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>0% Commission Exchange</span>
                </span>
                <h2 className="font-heading font-black text-2xl sm:text-3xl text-white leading-tight">
                  One Marketplace. Two Powerful Workspaces.
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-neutral-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-km-green-300 flex-shrink-0" />
                    <span>Farmers list crops in 60s & accept top bids directly</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-km-green-300 flex-shrink-0" />
                    <span>Buyers unlock all harvests, filter & bid live</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Auth Form Panel */}
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
              {/* Login / Sign Up Switcher */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="inline-flex p-1 rounded-full bg-km-cream-100 border border-km-cream-300/80">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setShowForgot(false);
                    }}
                    className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                      authMode === 'login'
                        ? 'bg-km-ink text-white shadow-km-sm'
                        : 'text-km-ink-muted hover:text-km-ink'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthError('');
                      setSignupStep('form');
                    }}
                    className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                      authMode === 'signup'
                        ? 'bg-km-ink text-white shadow-km-sm'
                        : 'text-km-ink-muted hover:text-km-ink'
                    }`}
                  >
                    Sign Up Free
                  </button>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-wider text-km-green-700 hidden sm:inline">
                  Instant Access
                </span>
              </div>

              {gateNotice && (
                <div className="mb-5 p-3.5 rounded-2xl bg-km-green-50 border border-km-green-300 text-km-green-900 text-xs font-semibold flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-km-green-700 flex-shrink-0" />
                  <span>{gateNotice}</span>
                </div>
              )}

              {resetSuccess && (
                <div className="mb-5 p-3.5 rounded-2xl bg-km-green-50 border border-km-green-300 text-km-green-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-km-green-700 flex-shrink-0" />
                  <span>{resetSuccess}</span>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {/* LOGIN MODE */}
              {authMode === 'login' ? (
                !showForgot ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <h3 className="font-heading text-2xl font-bold text-km-ink">
                        Welcome back
                      </h3>
                      <p className="text-xs text-km-ink-muted mt-0.5">
                        Sign in with your phone number or email to enter your workspace.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="mp-login-id" className="block text-xs font-bold text-km-ink mb-1.5">
                        Phone Number or Email *
                      </label>
                      <input
                        id="mp-login-id"
                        type="text"
                        required
                        value={loginId}
                        onChange={(e) => setLoginId(e.target.value)}
                        placeholder="03001234567 or name@example.com"
                        className="km-input"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="mp-login-pass" className="text-xs font-bold text-km-ink">
                          Password *
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowForgot(true);
                            setAuthError('');
                          }}
                          className="text-xs font-bold text-km-green-700 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <input
                        id="mp-login-pass"
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="km-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full km-btn-primary py-3.5 text-sm font-bold"
                    >
                      <span>{authLoading ? 'Signing in...' : 'Sign In & Unlock Marketplace'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <h3 className="font-heading text-xl font-bold text-km-ink">
                      Reset Password
                    </h3>
                    {resetStep === 'request' ? (
                      <form onSubmit={handleRequestReset} className="space-y-3.5">
                        <input
                          type="tel"
                          required
                          value={resetPhone}
                          onChange={(e) => setResetPhone(e.target.value)}
                          placeholder="Registered phone (e.g. 03001234567)"
                          className="km-input"
                        />
                        <button
                          type="submit"
                          disabled={resetLoading}
                          className="w-full km-btn-primary py-3 text-sm"
                        >
                          {resetLoading ? 'Sending...' : 'Send Reset Token'}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleExecuteReset} className="space-y-3.5">
                        <input
                          type="text"
                          required
                          value={resetToken}
                          onChange={(e) => setResetToken(e.target.value)}
                          placeholder="Reset Token"
                          className="km-input font-mono"
                        />
                        <input
                          type="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New Password"
                          className="km-input"
                        />
                        <button
                          type="submit"
                          disabled={resetLoading}
                          className="w-full km-btn-primary py-3 text-sm"
                        >
                          {resetLoading ? 'Updating...' : 'Update Password'}
                        </button>
                      </form>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowForgot(false)}
                      className="text-xs font-bold text-km-green-700 hover:underline"
                    >
                      Back to Login
                    </button>
                  </div>
                )
              ) : signupStep === 'verify' ? (
                /* OTP VERIFICATION STEP */
                <div className="space-y-5 text-center py-4">
                  <div className="w-14 h-14 rounded-2xl bg-km-green-100 text-km-green-800 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-km-ink">
                      Verify Phone Number
                    </h3>
                    <p className="text-xs text-km-ink-muted mt-1">
                      Enter the 6-digit code dispatched to <strong>{phone}</strong>
                    </p>
                  </div>
                  {mockOtp && (
                    <div className="inline-block px-4 py-2 rounded-xl bg-km-cream-100 border border-km-green-300 text-xs">
                      Verification Code:{' '}
                      <strong className="font-mono text-base text-km-green-800">{mockOtp}</strong>
                    </div>
                  )}
                  <form onSubmit={handleVerifyOtp} className="space-y-4 max-w-xs mx-auto">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="km-input text-center font-mono text-2xl tracking-widest"
                    />
                    <button
                      type="submit"
                      disabled={verifyingOtp}
                      className="w-full km-btn-primary py-3.5 text-sm font-bold"
                    >
                      {verifyingOtp ? 'Verifying...' : 'Confirm & Enter Workspace'}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => router.push(role === 'farmer' ? '/farmer' : '/buyer')}
                    className="text-xs font-semibold text-km-green-700 hover:underline"
                  >
                    Skip for now and go to my dashboard
                  </button>
                </div>
              ) : (
                /* SIGNUP FORM */
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-km-ink">
                      Create your free account
                    </h3>
                    <p className="text-xs text-km-ink-muted mt-0.5">
                      Choose Farmer to list produce or Buyer to browse & bid on all harvests.
                    </p>
                  </div>

                  {/* Role Selector */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('farmer')}
                      className={`p-3.5 rounded-2xl border-2 text-start transition-all flex items-center gap-3 ${
                        role === 'farmer'
                          ? 'border-km-green-700 bg-km-green-50 shadow-km-sm'
                          : 'border-km-green-200/80 bg-white hover:border-km-green-400'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          role === 'farmer'
                            ? 'bg-km-green-700 text-white'
                            : 'bg-km-cream-100 text-km-green-800'
                        }`}
                      >
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-km-ink">Farmer</div>
                        <div className="text-[11px] text-km-ink-muted">List & sell crops</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('buyer')}
                      className={`p-3.5 rounded-2xl border-2 text-start transition-all flex items-center gap-3 ${
                        role === 'buyer'
                          ? 'border-km-green-700 bg-km-green-50 shadow-km-sm'
                          : 'border-km-green-200/80 bg-white hover:border-km-green-400'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          role === 'buyer'
                            ? 'bg-km-green-700 text-white'
                            : 'bg-km-cream-100 text-km-green-800'
                        }`}
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-km-ink">Buyer</div>
                        <div className="text-[11px] text-km-ink-muted">Filter & bid live</div>
                      </div>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="mp-reg-name" className="block text-xs font-bold text-km-ink mb-1">
                        Full Name *
                      </label>
                      <input
                        id="mp-reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Muhammad Ali"
                        className="km-input py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="mp-reg-phone" className="block text-xs font-bold text-km-ink mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="mp-reg-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03001234567"
                        className="km-input py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="mp-reg-email" className="block text-xs font-bold text-km-ink mb-1">
                        Email (Optional)
                      </label>
                      <input
                        id="mp-reg-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="km-input py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="mp-reg-pass" className="block text-xs font-bold text-km-ink mb-1">
                        Password *
                      </label>
                      <input
                        id="mp-reg-pass"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="km-input py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                    <div>
                      <label htmlFor="mp-reg-district" className="block text-xs font-bold text-km-ink mb-1">
                        District *
                      </label>
                      <select
                        id="mp-reg-district"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="km-input py-2.5 text-sm"
                      >
                        {PAKISTAN_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoLocation}
                      disabled={locating}
                      className="km-btn-outline py-2.5 text-xs rounded-xl"
                    >
                      <MapPin className="w-3.5 h-3.5 text-km-green-700" />
                      <span>{locating ? 'Locating...' : 'Auto-Detect GPS'}</span>
                    </button>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-km-ink-muted cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 accent-km-green-700 rounded"
                    />
                    <span>
                      I agree to KissanMandi’s{' '}
                      <Link href="/terms" className="text-km-green-800 font-bold underline">
                        Terms of Service & Privacy Policy
                      </Link>{' '}
                      governed under Pak-Agri Judiciary.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full km-btn-primary py-3.5 text-sm font-bold"
                  >
                    <span>
                      {authLoading
                        ? 'Creating Account...'
                        : `Create Free ${role === 'farmer' ? 'Farmer' : 'Buyer'} Account`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="km-container py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
