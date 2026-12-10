'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Search,
  MapPin,
  Package,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Phone,
  Gavel,
  X,
  ShieldCheck,
  SlidersHorizontal,
  User as UserIcon,
  Save,
  RotateCcw,
} from 'lucide-react';
import { Product, ProductBid, BuyerProfile } from '@/lib/types';
import { API_BASE, resolveImageUrl } from '@/lib/api';
import ProductCard, { getCategoryFallbackImage } from '@/components/ui/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

const PRODUCT_CATEGORIES = [
  'All',
  'Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Oilseeds',
  'Cotton',
  'Sugarcane',
  'Fodder',
  'Other',
];

const PAKISTAN_DISTRICTS = [
  'All Locations',
  'Lahore',
  'Mardan',
  'Faisalabad',
  'Multan',
  'Rawalpindi',
  'Gujranwala',
  'Sargodha',
  'Bahawalpur',
  'Okara',
  'Sahiwal',
  'Peshawar',
  'Hyderabad',
  'Sukkur',
  'Quetta',
];

export default function BuyerDashboardPage() {
  const { user, token, loading, updateUser } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'browse' | 'my-bids' | 'profile'>('browse');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Catalog state
  const [products, setProducts] = useState<Product[]>([]);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Rich Filter state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [district, setDistrict] = useState('All Locations');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minQuantity, setMinQuantity] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // My Bids state
  const [myBids, setMyBids] = useState<ProductBid[]>([]);
  const [loadingBids, setLoadingBids] = useState(false);

  // Inspect & Place Bid Modal state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [bidPrice, setBidPrice] = useState('');
  const [bidQuantity, setBidQuantity] = useState('');
  const [bidNotes, setBidNotes] = useState('');
  const [submittingBid, setSubmittingBid] = useState(false);
  const [bidSuccess, setBidSuccess] = useState(false);
  const [bidError, setBidError] = useState('');

  // Buyer Profile state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileDistrict, setProfileDistrict] = useState(user?.district || 'Lahore');
  const [buyerProfile, setBuyerProfile] = useState<BuyerProfile>({
    businessName: user?.buyerProfile?.businessName || '',
    buyerType: user?.buyerProfile?.buyerType || 'wholesaler',
    ntnNumber: user?.buyerProfile?.ntnNumber || '',
    deliveryAddress: user?.buyerProfile?.deliveryAddress || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  useEffect(() => {
    if (!loading && (!user || user.role !== 'buyer')) {
      router.push('/marketplace?auth=login#auth');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileDistrict(user.district || 'Lahore');
      if (user.buyerProfile) {
        setBuyerProfile({
          businessName: user.buyerProfile.businessName || '',
          buyerType: user.buyerProfile.buyerType || 'wholesaler',
          ntnNumber: user.buyerProfile.ntnNumber || '',
          deliveryAddress: user.buyerProfile.deliveryAddress || '',
        });
      }
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      setFetching(true);
      setFetchError('');
      const params = new URLSearchParams();
      if (category !== 'All') params.append('category', category);
      if (district !== 'All Locations') params.append('district', district);
      if (search.trim()) params.append('search', search.trim());
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (minQuantity) params.append('minQuantity', minQuantity);
      params.append('sort', sortBy);
      params.append('limit', '36');

      const res = await fetch(`${API_BASE}/marketplace?${params.toString()}`);
      if (!res.ok) throw new Error(`Marketplace unavailable (${res.status})`);
      const data = await res.json();
      if (data.success && data.data?.products) {
        setProducts(data.data.products);
      }
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : 'Unable to load products.');
    } finally {
      setFetching(false);
    }
  };

  const fetchMyBids = async () => {
    if (!token) return;
    try {
      setLoadingBids(true);
      const res = await fetch(`${API_BASE}/products/bids/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setMyBids(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load buyer bids:', err);
    } finally {
      setLoadingBids(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'buyer') {
      fetchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, district, minPrice, maxPrice, minQuantity, sortBy, user?.role]);

  useEffect(() => {
    if (token && user?.role === 'buyer') {
      fetchMyBids();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.role]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setDistrict('All Locations');
    setMinPrice('');
    setMaxPrice('');
    setMinQuantity('');
    setSortBy('newest');
  };

  const openBidModal = (product: Product) => {
    setSelectedProduct(product);
    setActivePhotoIdx(0);
    setPhoneRevealed(false);
    const suggestedRate =
      product.highestBid && product.highestBid >= product.price
        ? product.highestBid + 20
        : product.price;
    setBidPrice(String(suggestedRate));
    setBidQuantity(String(product.minOrder || 1));
    setBidNotes('');
    setBidSuccess(false);
    setBidError('');
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !token) return;

    const rateNum = Number(bidPrice);
    const qtyNum = Number(bidQuantity);

    if (!rateNum || rateNum <= 0) {
      setBidError('Enter a valid bid price per unit in PKR.');
      return;
    }
    if (!qtyNum || qtyNum < selectedProduct.minOrder) {
      setBidError(`Minimum order for this lot is ${selectedProduct.minOrder} ${selectedProduct.unit}.`);
      return;
    }
    if (qtyNum > selectedProduct.quantity) {
      setBidError(`Only ${selectedProduct.quantity} ${selectedProduct.unit} available.`);
      return;
    }

    setSubmittingBid(true);
    setBidError('');
    try {
      const res = await fetch(`${API_BASE}/products/${selectedProduct._id}/bids`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bidPricePerUnit: rateNum,
          quantity: qtyNum,
          notes: bidNotes.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBidSuccess(true);
        setPhoneRevealed(true);
        showToast('success', `Bid of PKR ${rateNum.toLocaleString()}/${selectedProduct.unit} sent to farmer!`);
        fetchProducts();
        fetchMyBids();
      } else {
        setBidError(data.error?.message || data.message || 'Could not submit bid.');
      }
    } catch {
      setBidError('Network error while placing bid.');
    } finally {
      setSubmittingBid(false);
    }
  };

  const handleWithdrawBid = async (bidId: string) => {
    try {
      const res = await fetch(`${API_BASE}/products/bids/${bidId}/withdraw`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Bid withdrawn.');
        fetchMyBids();
      } else {
        showToast('error', data.error?.message || 'Unable to withdraw bid.');
      }
    } catch {
      showToast('error', 'Network error withdrawing bid.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileName.trim(),
          district: profileDistrict,
          buyerProfile,
        }),
      });
      const data = await res.json();
      if (data.success) {
        updateUser({
          name: profileName.trim(),
          district: profileDistrict,
          buyerProfile: data.data?.buyerProfile,
        });
        showToast('success', 'Buyer profile updated.');
      } else {
        showToast('error', data.error?.message || 'Update failed.');
      }
    } catch {
      showToast('error', 'Network error updating profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const acceptedBidsCount = myBids.filter((b) => b.status === 'accepted').length;

  if (loading || !user || user.role !== 'buyer') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-km-green-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="km-container py-8 sm:py-10 space-y-8">
      {/* Live Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 sm:bottom-6 end-4 sm:end-6 z-50 max-w-md px-5 py-3.5 rounded-2xl shadow-km-lg border flex items-center gap-3 text-sm font-bold animate-fade-up ${
            toast.type === 'success'
              ? 'bg-[#0B1910] text-white border-km-green-500'
              : 'bg-red-950 text-white border-red-400'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-km-green-300 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0" />
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ms-2 text-white/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Buyer Desk Header */}
      <div className="bg-[#0B1910] text-white rounded-[2rem] p-6 sm:p-8 shadow-km-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-km-green-300 text-km-ink text-[11px] font-bold uppercase tracking-wider">
              Verified Buyer Desk
            </span>
            <span className="text-xs text-km-green-200 font-medium flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {user.district} District · 0% Commission Bidding
            </span>
          </div>
          <h1 className="font-heading font-black text-2xl sm:text-4xl text-white tracking-tight">
            Welcome, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 font-light">
            Filter all verified farm harvests across Pakistan, inspect lots, and place live bids directly to growers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'browse', label: `All Products (${products.length})`, icon: Package },
              {
                id: 'my-bids',
                label: `My Bids (${myBids.length})${acceptedBidsCount > 0 ? ` · ${acceptedBidsCount} Won` : ''}`,
                icon: Gavel,
              },
              { id: 'profile', label: 'Buyer Profile', icon: UserIcon },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-km-green-300 text-km-ink shadow-km-sm'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =======================================================
          TAB 1: BROWSE ALL PRODUCTS + FULL FILTERS + LIVE BIDDING
      ======================================================= */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          {/* Comprehensive Filter Bar */}
          <div className="km-card p-5 sm:p-6 space-y-4">
            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <SlidersHorizontal className="w-4 h-4 text-km-green-700 flex-shrink-0 me-1" />
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    category === cat
                      ? 'bg-km-ink text-white shadow-km-sm'
                      : 'bg-km-cream-100 text-km-ink-muted hover:text-km-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search + District + Price + MinQty + Sort */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchProducts();
                }}
                className="md:col-span-4 flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-km-ink-subtle absolute start-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search crop, variety, district..."
                    className="km-input ps-10 py-2.5 text-sm"
                  />
                </div>
                <button type="submit" className="km-btn-primary py-2.5 px-4 text-xs">
                  Go
                </button>
              </form>

              <div className="md:col-span-2">
                <select
                  aria-label="Filter by district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="km-input py-2.5 text-xs font-bold"
                >
                  {PAKISTAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min PKR"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="km-input py-2.5 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Max PKR"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="km-input py-2.5 text-xs"
                />
              </div>

              <div className="md:col-span-3 flex items-center gap-2">
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="km-input py-2.5 text-xs font-bold flex-1"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="qty_desc">Highest Stock</option>
                  <option value="popular">Most Popular</option>
                </select>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Reset filters"
                  className="p-2.5 rounded-xl border border-km-green-200 hover:bg-km-green-50 text-km-green-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={fetchProducts}
                  title="Refresh catalog"
                  className="p-2.5 rounded-xl border border-km-green-200 hover:bg-km-green-50 text-km-green-800"
                >
                  <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {fetchError && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600" />
                {fetchError}
              </span>
              <button type="button" onClick={fetchProducts} className="underline">
                Retry
              </button>
            </div>
          )}

          {/* Product Grid */}
          {fetching ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-km-green-300 p-14 text-center space-y-4">
              <Package className="w-12 h-12 text-km-green-700 mx-auto" />
              <h3 className="font-heading text-xl font-bold text-km-ink">
                No active produce matches your filters
              </h3>
              <p className="text-sm text-km-ink-muted">
                Reset filters to view all harvests currently listed by verified farmers.
              </p>
              <button type="button" onClick={handleResetFilters} className="km-btn-primary text-sm">
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  ctaLabel="Inspect & Place Bid"
                  onAction={openBidModal}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* =======================================================
          TAB 2: MY BIDS TRACKER
      ======================================================= */}
      {activeTab === 'my-bids' && (
        <div className="km-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-km-green-100 pb-4">
            <div>
              <h2 className="font-heading text-2xl font-bold text-km-ink">My Placed Bids</h2>
              <p className="text-xs text-km-ink-muted mt-0.5">
                Track farmer responses. Accepted bids unlock direct phone coordination.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchMyBids}
              className="km-btn-outline py-2 px-4 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingBids ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingBids ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-km-green-700 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : myBids.length === 0 ? (
            <div className="py-14 text-center bg-km-cream-100 border-2 border-dashed border-km-green-300 rounded-3xl p-8 space-y-3">
              <Gavel className="w-10 h-10 text-km-green-700 mx-auto" />
              <h3 className="font-heading text-lg font-bold text-km-ink">No bids placed yet</h3>
              <p className="text-sm text-km-ink-muted">
                Browse active farm produce and submit your first direct bid.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('browse')}
                className="km-btn-primary text-sm"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myBids.map((bid) => {
                const isAccepted = bid.status === 'accepted';
                const isPending = bid.status === 'pending';

                return (
                  <div
                    key={bid._id}
                    className={`rounded-3xl border-2 p-5 sm:p-6 space-y-4 ${
                      isAccepted
                        ? 'border-km-green-500 bg-km-green-50/50'
                        : 'border-km-green-200/80 bg-white'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-3 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                              isAccepted
                                ? 'bg-km-green-700 text-white'
                                : isPending
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-neutral-200 text-neutral-700'
                            }`}
                          >
                            {bid.status}
                          </span>
                          <h3 className="font-heading font-bold text-lg text-km-ink">
                            {bid.product?.title || 'Farm Listing'}
                          </h3>
                        </div>
                        <p className="text-xs text-km-ink-muted">
                          Farmer: <strong className="text-km-ink">{bid.farmer?.name}</strong> (
                          {bid.farmer?.district}) · Placed{' '}
                          {new Date(bid.createdAt).toLocaleString()}
                        </p>
                        {bid.farmerNote && (
                          <p className="text-xs font-semibold text-km-green-900 bg-white px-3.5 py-2 rounded-xl border border-km-green-200 inline-block mt-1">
                            Farmer Note: “{bid.farmerNote}”
                          </p>
                        )}
                      </div>

                      <div className="bg-km-cream-100 rounded-2xl px-5 py-3.5 flex items-center gap-6 self-start md:self-auto">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-km-ink-subtle block">
                            Your Bid
                          </span>
                          <span className="km-price text-lg">
                            PKR {bid.bidPricePerUnit.toLocaleString()}
                          </span>
                          <span className="text-xs text-km-ink-subtle"> / {bid.product?.unit}</span>
                        </div>
                        <div className="border-s border-km-cream-300 ps-5">
                          <span className="text-[10px] font-bold uppercase text-km-ink-subtle block">
                            Total ({bid.quantity} {bid.product?.unit})
                          </span>
                          <span className="font-heading font-black text-lg text-km-ink tabular-nums">
                            PKR {bid.totalAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isAccepted && (
                      <div className="pt-3 border-t border-km-green-200 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-km-green-800">
                          Congratulations! The farmer accepted your bid. Call directly for pickup & COD:
                        </span>
                        <a
                          href={`tel:${bid.farmer?.phone}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-km-green-700 hover:bg-km-green-800 text-white text-sm font-bold"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{bid.farmer?.phone}</span>
                        </a>
                      </div>
                    )}

                    {isPending && (
                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleWithdrawBid(bid._id)}
                          className="text-xs font-bold text-red-700 hover:underline"
                        >
                          Withdraw Bid
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =======================================================
          TAB 3: BUYER PROFILE
      ======================================================= */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl bg-white rounded-3xl border border-km-green-200/90 shadow-km-sm p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-km-green-100 pb-4">
            <h2 className="font-heading text-2xl font-bold text-km-ink">Buyer & Business Profile</h2>
            <p className="text-xs text-km-ink-muted mt-0.5">
              Complete your commercial credentials so farmers prioritize your bids.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="km-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Primary District</label>
              <select
                value={profileDistrict}
                onChange={(e) => setProfileDistrict(e.target.value)}
                className="km-input"
              >
                {PAKISTAN_DISTRICTS.filter((d) => d !== 'All Locations').map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">
                Business / Mill / Company Name
              </label>
              <input
                type="text"
                value={buyerProfile.businessName || ''}
                onChange={(e) => setBuyerProfile({ ...buyerProfile, businessName: e.target.value })}
                placeholder="e.g. Al-Rehman Rice Mills"
                className="km-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Buyer Type</label>
              <select
                value={buyerProfile.buyerType || 'wholesaler'}
                onChange={(e) =>
                  setBuyerProfile({
                    ...buyerProfile,
                    buyerType: e.target.value as BuyerProfile['buyerType'],
                  })
                }
                className="km-input"
              >
                <option value="wholesaler">Wholesaler</option>
                <option value="processor">Flour / Rice Mill / Processor</option>
                <option value="exporter">Exporter</option>
                <option value="retailer">Retailer / Mart</option>
                <option value="individual">Individual Bulk Buyer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">NTN Number (Optional)</label>
              <input
                type="text"
                value={buyerProfile.ntnNumber || ''}
                onChange={(e) => setBuyerProfile({ ...buyerProfile, ntnNumber: e.target.value })}
                placeholder="e.g. 1234567-8"
                className="km-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">
                Delivery / Warehouse Address
              </label>
              <input
                type="text"
                value={buyerProfile.deliveryAddress || ''}
                onChange={(e) =>
                  setBuyerProfile({ ...buyerProfile, deliveryAddress: e.target.value })
                }
                placeholder="City & unloading facility"
                className="km-input"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={profileSaving} className="km-btn-primary px-8 py-3 text-sm font-bold">
              <Save className="w-4 h-4" />
              <span>{profileSaving ? 'Saving...' : 'Save Buyer Profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* =======================================================
          PRODUCT INSPECTION & LIVE BIDDING MODAL
      ======================================================= */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-km-green-900/60 backdrop-blur-sm overflow-y-auto"
        >
          <div className="bg-white rounded-[2rem] max-w-3xl w-full p-6 sm:p-8 shadow-km-lg border border-km-green-200 space-y-6 my-8">
            <div className="flex items-start justify-between gap-4 border-b border-km-green-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="km-badge">{selectedProduct.category}</span>
                  {(selectedProduct.bidsCount || 0) > 0 && (
                    <span className="px-3 py-1 rounded-full bg-km-ink text-km-green-300 text-[11px] font-bold">
                      {selectedProduct.bidsCount} Active Bids · Top: PKR{' '}
                      {(selectedProduct.highestBid || selectedProduct.price).toLocaleString()}
                    </span>
                  )}
                </div>
                <h2 className="font-heading text-2xl font-bold text-km-ink">
                  {selectedProduct.title}
                </h2>
                <p className="text-xs text-km-ink-muted flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-km-green-700" />
                  <span>
                    {selectedProduct.location?.district} District · Grower:{' '}
                    <strong className="text-km-ink">{selectedProduct.farmer?.name}</strong>
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close modal"
                className="p-2 rounded-full hover:bg-km-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left: Gallery & Specs */}
              <div className="md:col-span-6 space-y-4">
                {(() => {
                  const imgs =
                    selectedProduct.images && selectedProduct.images.length > 0
                      ? selectedProduct.images.map((i) => resolveImageUrl(i))
                      : [getCategoryFallbackImage(selectedProduct.category)];
                  return (
                    <>
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-km-cream-200 border border-km-green-200">
                        <Image
                          src={imgs[activePhotoIdx] || imgs[0]}
                          alt={selectedProduct.title}
                          fill
                          sizes="360px"
                          className="object-cover"
                        />
                      </div>
                      {imgs.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto">
                          {imgs.map((src, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActivePhotoIdx(idx)}
                              className={`relative w-16 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 ${
                                activePhotoIdx === idx ? 'border-km-green-700' : 'border-transparent opacity-70'
                              }`}
                            >
                              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}

                <p className="text-xs text-km-ink-muted leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="bg-km-cream-100 rounded-2xl p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-km-ink-muted">Farmer Asking Price:</span>
                    <strong className="text-km-green-800">
                      PKR {selectedProduct.price.toLocaleString()} / {selectedProduct.unit}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-km-ink-muted">Available Stock:</span>
                    <strong className="text-km-ink">
                      {selectedProduct.quantity.toLocaleString()} {selectedProduct.unit}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-km-ink-muted">Minimum Order:</span>
                    <strong className="text-km-ink">
                      {selectedProduct.minOrder} {selectedProduct.unit}
                    </strong>
                  </div>
                </div>

                {phoneRevealed ? (
                  <div className="p-3.5 bg-km-green-50 border border-km-green-300 rounded-2xl text-center">
                    <span className="text-[10px] font-bold uppercase text-km-green-800 block">
                      Farmer Direct Phone
                    </span>
                    <a
                      href={`tel:${selectedProduct.farmer?.phone}`}
                      className="font-heading text-lg font-black text-km-ink hover:text-km-green-700"
                    >
                      {selectedProduct.farmer?.phone || '0300-XXXXXXX'}
                    </a>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPhoneRevealed(true)}
                    className="w-full km-btn-light py-2.5 text-xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Reveal Farmer Phone Number</span>
                  </button>
                )}
              </div>

              {/* Right: Live Bid Submission Form */}
              <div className="md:col-span-6 bg-km-cream-50 rounded-3xl border border-km-green-200/80 p-5">
                {bidSuccess ? (
                  <div className="py-6 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-km-green-100 text-km-green-700 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-km-ink">
                      Bid Sent to Farmer!
                    </h3>
                    <p className="text-xs text-km-ink-muted leading-relaxed">
                      Your offer of{' '}
                      <strong>
                        PKR {Number(bidPrice).toLocaleString()} / {selectedProduct.unit}
                      </strong>{' '}
                      for{' '}
                      <strong>
                        {bidQuantity} {selectedProduct.unit}
                      </strong>{' '}
                      is live in {selectedProduct.farmer?.name}’s Farmer Studio.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(null);
                        setActiveTab('my-bids');
                      }}
                      className="w-full km-btn-primary py-3 text-xs font-bold"
                    >
                      Track in My Bids
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePlaceBid} className="space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-km-green-800">
                      <ShieldCheck className="w-4 h-4 text-km-green-700" />
                      <span>Submit Direct Farm-Gate Bid</span>
                    </div>

                    {bidError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-bold"
                      >
                        {bidError}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-km-ink mb-1">
                        Your Bid Price (PKR / {selectedProduct.unit}) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={bidPrice}
                        onChange={(e) => setBidPrice(e.target.value)}
                        className="km-input py-2.5 text-base font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-km-ink mb-1">
                        Quantity ({selectedProduct.unit}) *{' '}
                        <span className="font-normal text-km-ink-subtle">
                          (Min {selectedProduct.minOrder} · Max {selectedProduct.quantity})
                        </span>
                      </label>
                      <input
                        type="number"
                        min={selectedProduct.minOrder}
                        max={selectedProduct.quantity}
                        required
                        value={bidQuantity}
                        onChange={(e) => setBidQuantity(e.target.value)}
                        className="km-input py-2.5 text-base font-bold"
                      />
                    </div>

                    {/* Live Total Calculator */}
                    <div className="p-3.5 rounded-2xl bg-[#0B1910] text-white flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider text-km-green-200 font-bold">
                        Total Bid Value
                      </span>
                      <span className="font-heading font-black text-xl text-km-green-300 tabular-nums">
                        PKR {(Number(bidPrice || 0) * Number(bidQuantity || 0)).toLocaleString()}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-km-ink mb-1">
                        Pickup / Payment Notes (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={bidNotes}
                        onChange={(e) => setBidNotes(e.target.value)}
                        placeholder="e.g. Ready to send truck tomorrow morning, Cash on Delivery..."
                        className="km-input text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingBid}
                      className="w-full km-btn-primary py-3.5 text-sm font-bold"
                    >
                      <Gavel className="w-4 h-4" />
                      <span>{submittingBid ? 'Placing Bid...' : 'Place Direct Bid'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
