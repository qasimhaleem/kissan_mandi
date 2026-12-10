'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  PlusCircle,
  Package,
  Layers,
  TrendingUp,
  MapPin,
  PauseCircle,
  PlayCircle,
  Trash2,
  Edit,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Gavel,
  Phone,
  Upload,
  X,
  User as UserIcon,
  Search,
  Sparkles,
  Check,
  XCircle,
  CheckSquare,
} from 'lucide-react';
import { Product, FarmerProfile, ProductBid } from '@/lib/types';
import { API_BASE, resolveImageUrl } from '@/lib/api';
import { getCategoryFallbackImage } from '@/components/ui/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

interface AnalyticsData {
  totalProducts: number;
  activeProducts: number;
  pausedProducts: number;
  soldOutProducts: number;
  totalInventoryQuantity: number;
  totalEstimatedValue: number;
  totalViews: number;
  totalInquiries: number;
  totalBidsReceived?: number;
  pendingBidsCount?: number;
  acceptedBidsCount?: number;
}

const PRODUCT_CATEGORIES = [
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

const PRODUCT_UNITS = ['KG', 'Maund', 'Ton', 'Bale', 'Crate', 'Bag'];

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
  'Peshawar',
  'Swat',
  'Hyderabad',
  'Sukkur',
  'Quetta',
];

const QUICK_CROP_PRESETS = [
  { label: 'Basmati Rice', title: 'Super Kernel Basmati Paddy', category: 'Grains', unit: 'Maund', price: '4400' },
  { label: 'Milling Wheat', title: 'Certified Milling Wheat', category: 'Grains', unit: 'Maund', price: '3900' },
  { label: 'Chaunsa Mango', title: 'Export-Grade Chaunsa Mangoes', category: 'Fruits', unit: 'Crate', price: '2800' },
  { label: 'Fresh Tomatoes', title: 'Grade-A Vine-Ripened Tomatoes', category: 'Vegetables', unit: 'KG', price: '115' },
  { label: 'Table Potatoes', title: 'Fresh Mozika Table Potatoes', category: 'Vegetables', unit: 'Bag', price: '1950' },
  { label: 'Raw Cotton', title: 'High-Grade Punjab Cotton', category: 'Cotton', unit: 'Maund', price: '8500' },
];

function FarmerAdminContent() {
  const { user, token, loading, updateUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTabParam = searchParams?.get('tab');
  const initialTab: 'products' | 'add' | 'bids' | 'profile' =
    initialTabParam === 'add'
      ? 'add'
      : initialTabParam === 'bids'
      ? 'bids'
      : initialTabParam === 'profile'
      ? 'profile'
      : 'products';

  const [activeTab, setActiveTab] = useState<'products' | 'add' | 'bids' | 'profile'>(initialTab);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Products & Analytics state
  const [products, setProducts] = useState<Product[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [bids, setBids] = useState<ProductBid[]>([]);
  const [fetching, setFetching] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'sold_out'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Edit Product Modal state
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Vegetables');
  const [editDescription, setEditDescription] = useState('');
  const [editUnit, setEditUnit] = useState('KG');
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [editMinOrder, setEditMinOrder] = useState('');
  const [editDistrict, setEditDistrict] = useState('Lahore');
  const [editStatus, setEditStatus] = useState<'active' | 'paused' | 'sold_out'>('active');
  const [editSaving, setEditSaving] = useState(false);

  // Add Product Form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Grains');
  const [newDescription, setNewDescription] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('Maund');
  const [newQuantity, setNewQuantity] = useState('');
  const [newMinOrder, setNewMinOrder] = useState('10');
  const [newDistrict, setNewDistrict] = useState(user?.district || 'Lahore');
  const [newAddress, setNewAddress] = useState(user?.farmerProfile?.farmAddress || '');
  const [newCoords, setNewCoords] = useState(user?.coordinates || { lat: 31.5204, lng: 74.3587 });
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [useCategoryPhoto, setUseCategoryPhoto] = useState(false);
  const [submittingNew, setSubmittingNew] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bids filter & response state
  const [bidStatusFilter, setBidStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [bidNotesMap, setBidNotesMap] = useState<Record<string, string>>({});
  const [markSoldMap, setMarkSoldMap] = useState<Record<string, boolean>>({});
  const [respondingBidId, setRespondingBidId] = useState<string | null>(null);

  // Farm Profile state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileDistrict, setProfileDistrict] = useState(user?.district || 'Lahore');
  const [farmData, setFarmData] = useState<FarmerProfile>({
    farmSizeAcres: user?.farmerProfile?.farmSizeAcres || 0,
    primaryCrops: user?.farmerProfile?.primaryCrops || [],
    experienceYears: user?.farmerProfile?.experienceYears || 0,
    farmAddress: user?.farmerProfile?.farmAddress || '',
    cnic: user?.farmerProfile?.cnic || '',
  });
  const [cropsText, setCropsText] = useState((user?.farmerProfile?.primaryCrops || []).join(', '));
  const [profileSaving, setProfileSaving] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  useEffect(() => {
    if (!loading && (!user || user.role !== 'farmer')) {
      router.push('/marketplace?auth=login#auth');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileDistrict(user.district || 'Lahore');
      setNewDistrict((prev) => prev || user.district || 'Lahore');
      if (user.farmerProfile) {
        setFarmData({
          farmSizeAcres: user.farmerProfile.farmSizeAcres || 0,
          primaryCrops: user.farmerProfile.primaryCrops || [],
          experienceYears: user.farmerProfile.experienceYears || 0,
          farmAddress: user.farmerProfile.farmAddress || '',
          cnic: user.farmerProfile.cnic || '',
        });
        setCropsText((user.farmerProfile.primaryCrops || []).join(', '));
      }
    }
  }, [user]);

  const loadAllFarmerData = async () => {
    if (!token) return;
    setFetching(true);
    try {
      const [prodRes, anaRes, bidsRes] = await Promise.all([
        fetch(`${API_BASE}/products/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE}/products/mine/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE}/products/bids/received`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const [prodData, anaData, bidsData] = await Promise.all([
        prodRes.json(),
        anaRes.json(),
        bidsRes.json(),
      ]);

      if (prodData.success) setProducts(prodData.data || []);
      if (anaData.success) setAnalytics(anaData.data || null);
      if (bidsData.success) setBids(bidsData.data || []);
    } catch (err) {
      console.error('Error loading farmer studio:', err);
      showToast('error', 'Could not reach server. Please refresh.');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (token && user?.role === 'farmer') {
      loadAllFarmerData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.role]);

  // Quick Status Change (active / paused / sold_out)
  const handleStatusChange = async (productId: string, nextStatus: 'active' | 'paused' | 'sold_out') => {
    try {
      setActionLoading(productId);
      const res = await fetch(`${API_BASE}/products/${productId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) => (p._id === productId ? { ...p, status: nextStatus } : p))
        );
        showToast('success', `Listing updated to ${nextStatus.replace('_', ' ').toUpperCase()}.`);
        loadAllFarmerData();
      } else {
        showToast('error', data.error?.message || 'Status update failed.');
      }
    } catch {
      showToast('error', 'Network error while updating status.');
    } finally {
      setActionLoading(null);
    }
  };

  // Delete Product
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setActionLoading(deleteTarget._id);
      const res = await fetch(`${API_BASE}/products/${deleteTarget._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
        setDeleteTarget(null);
        showToast('success', 'Product listing deleted.');
        loadAllFarmerData();
      } else {
        showToast('error', data.error?.message || 'Delete failed.');
      }
    } catch {
      showToast('error', 'Network error while deleting product.');
    } finally {
      setActionLoading(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (p: Product) => {
    setEditTarget(p);
    setEditTitle(p.title);
    setEditCategory(p.category);
    setEditDescription(p.description);
    setEditUnit(p.unit);
    setEditPrice(String(p.price));
    setEditQuantity(String(p.quantity));
    setEditMinOrder(String(p.minOrder));
    setEditDistrict(p.location?.district || user?.district || 'Lahore');
    setEditStatus(p.status === 'paused' || p.status === 'sold_out' ? p.status : 'active');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditSaving(true);
    try {
      const res = await fetch(`${API_BASE}/products/${editTarget._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          category: editCategory,
          description: editDescription.trim(),
          unit: editUnit,
          price: Number(editPrice),
          quantity: Number(editQuantity),
          minOrder: Number(editMinOrder),
          district: editDistrict,
          status: editStatus,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditTarget(null);
        showToast('success', 'Product details updated.');
        loadAllFarmerData();
      } else {
        showToast('error', data.error?.message || 'Failed to update product.');
      }
    } catch {
      showToast('error', 'Network error while saving edits.');
    } finally {
      setEditSaving(false);
    }
  };

  // Add New Product handlers
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);
    if (photos.length + filesArray.length > 5) {
      showToast('error', 'Maximum 5 photos allowed per listing.');
      return;
    }
    setPhotos((prev) => [...prev, ...filesArray]);
    setPreviews((prev) => [...prev, ...filesArray.map((f) => URL.createObjectURL(f))]);
    setUseCategoryPhoto(false);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDetectLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setNewCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          showToast('success', 'GPS coordinates captured.');
        },
        () => showToast('error', 'GPS unavailable — using selected district.')
      );
    }
  };

  const handlePublishProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim() || Number(newPrice) <= 0 || Number(newQuantity) <= 0) {
      showToast('error', 'Please fill title, description, price, and quantity.');
      return;
    }
    if (photos.length === 0 && !useCategoryPhoto) {
      showToast('error', 'Upload at least 1 harvest photo or toggle "Use Verified Category Photo".');
      return;
    }

    setSubmittingNew(true);
    try {
      const formData = new FormData();
      formData.append('title', newTitle.trim());
      formData.append('category', newCategory);
      formData.append('description', newDescription.trim());
      formData.append('price', newPrice);
      formData.append('unit', newUnit);
      formData.append('quantity', newQuantity);
      formData.append('minOrder', newMinOrder || '1');
      formData.append('district', newDistrict);
      formData.append('address', newAddress.trim());
      formData.append('lat', String(newCoords.lat));
      formData.append('lng', String(newCoords.lng));

      if (photos.length > 0) {
        photos.forEach((file) => formData.append('images', file));
      } else {
        formData.append('images', JSON.stringify([getCategoryFallbackImage(newCategory)]));
      }

      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setNewTitle('');
        setNewDescription('');
        setNewPrice('');
        setNewQuantity('');
        setPhotos([]);
        setPreviews([]);
        setUseCategoryPhoto(false);
        showToast('success', `"${data.data.title}" is now LIVE on the Marketplace!`);
        setActiveTab('products');
        loadAllFarmerData();
      } else {
        showToast('error', data.error?.message || 'Failed to publish product.');
      }
    } catch {
      showToast('error', 'Network error while publishing listing.');
    } finally {
      setSubmittingNew(false);
    }
  };

  // Respond to Buyer Bid (Accept or Reject)
  const handleRespondBid = async (bidId: string, action: 'accepted' | 'rejected') => {
    setRespondingBidId(bidId);
    try {
      const res = await fetch(`${API_BASE}/products/bids/${bidId}/respond`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          farmerNote: bidNotesMap[bidId] || '',
          markSoldOut: Boolean(markSoldMap[bidId]),
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(
          'success',
          action === 'accepted'
            ? 'Bid Accepted! Buyer direct phone is now unlocked.'
            : 'Bid declined.'
        );
        loadAllFarmerData();
      } else {
        showToast('error', data.error?.message || 'Could not update bid.');
      }
    } catch {
      showToast('error', 'Network error responding to bid.');
    } finally {
      setRespondingBidId(null);
    }
  };

  // Save Farm Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const parsedCrops = cropsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileName.trim(),
          district: profileDistrict,
          farmerProfile: {
            farmSizeAcres: Number(farmData.farmSizeAcres) || 0,
            experienceYears: Number(farmData.experienceYears) || 0,
            primaryCrops: parsedCrops,
            cnic: farmData.cnic || '',
            farmAddress: farmData.farmAddress || '',
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        updateUser({
          name: profileName.trim(),
          district: profileDistrict,
          farmerProfile: data.data?.farmerProfile,
        });
        showToast('success', 'Farm profile saved successfully.');
      } else {
        showToast('error', data.error?.message || 'Failed to update profile.');
      }
    } catch {
      showToast('error', 'Network error saving farm profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesSearch =
      !productSearch.trim() ||
      p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const filteredBids = bids.filter((b) =>
    bidStatusFilter === 'all' ? true : b.status === bidStatusFilter
  );

  const pendingBidsCount = bids.filter((b) => b.status === 'pending').length;

  if (loading || !user || user.role !== 'farmer') {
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

      {/* Farmer Admin Hero Header */}
      <div className="bg-[#0B1910] text-white rounded-[2rem] p-6 sm:p-8 shadow-km-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-km-green-300 text-km-ink text-[11px] font-bold uppercase tracking-wider">
              Farmer Admin Studio
            </span>
            <span className="text-xs text-km-green-200 font-medium flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {user.district} District · {user.phone}
            </span>
          </div>
          <h1 className="font-heading font-black text-2xl sm:text-4xl text-white tracking-tight">
            Assalam-o-Alaikum, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 font-light">
            List harvests in seconds, manage live inventory, and accept top buyer bids with 0% commission.
          </p>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'products', label: `My Products (${products.length})`, icon: Package },
              { id: 'add', label: 'List Product', icon: PlusCircle },
              {
                id: 'bids',
                label: `Bids Received${pendingBidsCount > 0 ? ` (${pendingBidsCount} New)` : ''}`,
                icon: Gavel,
              },
              { id: 'profile', label: 'Farm Profile', icon: UserIcon },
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

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Listings',
            value: analytics?.activeProducts ?? products.filter((p) => p.status === 'active').length,
            sub: `${products.length} total posted`,
            icon: Package,
          },
          {
            label: 'Total Inventory',
            value: (analytics?.totalInventoryQuantity || 0).toLocaleString(),
            sub: 'Units across lots',
            icon: Layers,
          },
          {
            label: 'Portfolio Value',
            value: `PKR ${(analytics?.totalEstimatedValue || 0).toLocaleString()}`,
            sub: 'Estimated harvest value',
            icon: TrendingUp,
          },
          {
            label: 'Buyer Bids',
            value: bids.length,
            sub: `${pendingBidsCount} awaiting your response`,
            icon: Gavel,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="km-card p-5 space-y-2">
              <div className="flex items-center justify-between text-km-ink-muted">
                <span className="text-[11px] font-bold uppercase tracking-wider">{kpi.label}</span>
                <div className="w-8 h-8 rounded-xl bg-km-green-100 text-km-green-800 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="font-heading font-black text-2xl sm:text-3xl text-km-ink tabular-nums truncate">
                {kpi.value}
              </div>
              <p className="text-xs text-km-ink-subtle">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* =======================================================
          TAB 1: MY PRODUCTS CATALOG & CONTROLS
      ======================================================= */}
      {activeTab === 'products' && (
        <div className="km-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-km-green-100 pb-5">
            <div>
              <h2 className="font-heading text-2xl font-bold text-km-ink">My Produce Catalog</h2>
              <p className="text-xs text-km-ink-muted mt-0.5">
                Edit prices, pause stock, mark sold out, or add a new harvest anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-km-ink-subtle absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter my products..."
                  className="km-input ps-9 py-2 text-xs rounded-full w-44 sm:w-52"
                />
              </div>

              <div className="flex bg-km-cream-100 p-1 rounded-full border border-km-cream-300/70 text-xs font-bold">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Active' },
                    { id: 'paused', label: 'Paused' },
                    { id: 'sold_out', label: 'Sold Out' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-full transition-all ${
                      statusFilter === st.id
                        ? 'bg-km-ink text-white'
                        : 'text-km-ink-muted hover:text-km-ink'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={loadAllFarmerData}
                aria-label="Refresh listings"
                className="p-2 rounded-full border border-km-green-200 hover:bg-km-green-50 text-km-green-800"
              >
                <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {fetching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-km-cream-100 border-2 border-dashed border-km-green-300 rounded-3xl p-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-km-green-100 text-km-green-800 flex items-center justify-center mx-auto">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="font-heading text-xl font-bold text-km-ink">
                {products.length === 0 ? 'List your first harvest' : 'No products match this filter'}
              </h3>
              <p className="text-sm text-km-ink-muted max-w-md mx-auto">
                Publish your crops in under a minute and start receiving direct bids from commercial buyers.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                className="km-btn-primary px-7 py-3 text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>List New Product</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const imgSrc = product.images?.[0]
                  ? resolveImageUrl(product.images[0])
                  : getCategoryFallbackImage(product.category);
                const busy = actionLoading === product._id;

                return (
                  <article
                    key={product._id}
                    className="bg-white border border-km-green-200/80 rounded-3xl overflow-hidden shadow-km-sm hover:shadow-km-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-km-cream-200 overflow-hidden">
                        <Image
                          src={imgSrc}
                          alt={product.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <div className="absolute top-3 start-3">
                          <span className="px-3 py-1 rounded-full bg-white/95 text-km-green-800 text-[11px] font-bold uppercase shadow-km-sm">
                            {product.category}
                          </span>
                        </div>
                        <div className="absolute top-3 end-3">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase shadow-km-sm ${
                              product.status === 'active'
                                ? 'bg-km-green-700 text-white'
                                : product.status === 'sold_out'
                                ? 'bg-km-ink text-km-green-300'
                                : 'bg-km-cream-200 text-km-ink'
                            }`}
                          >
                            {product.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div>
                          <h3 className="font-heading font-bold text-lg text-km-ink line-clamp-1">
                            {product.title}
                          </h3>
                          <p className="text-xs text-km-ink-muted flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-km-green-700" />
                            <span>{product.location?.district || user.district}</span>
                          </p>
                        </div>

                        <div className="bg-km-cream-100 rounded-2xl p-3.5 flex items-center justify-between">
                          <div>
                            <span className="text-[11px] uppercase font-bold text-km-ink-subtle block">
                              Ask Price
                            </span>
                            <span className="km-price text-lg">
                              PKR {product.price.toLocaleString()}
                            </span>
                            <span className="text-xs text-km-ink-subtle"> / {product.unit}</span>
                          </div>
                          <div className="text-end">
                            <span className="text-[11px] uppercase font-bold text-km-ink-subtle block">
                              Stock
                            </span>
                            <span className="font-bold text-sm text-km-ink tabular-nums">
                              {product.quantity.toLocaleString()} {product.unit}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-km-ink-muted">
                          <span>
                            Top Bid:{' '}
                            <strong className="text-km-green-800">
                              {product.highestBid ? `PKR ${product.highestBid.toLocaleString()}` : 'No bids yet'}
                            </strong>
                          </span>
                          <span>
                            Bids: <strong className="text-km-ink">{product.bidsCount || 0}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-4 border-t border-km-green-100 bg-km-cream-50 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleStatusChange(
                              product._id,
                              product.status === 'active' ? 'paused' : 'active'
                            )
                          }
                          className="px-3 py-1.5 rounded-full border border-km-green-300 bg-white hover:bg-km-green-50 text-xs font-bold text-km-green-800 inline-flex items-center gap-1"
                        >
                          {product.status === 'active' ? (
                            <>
                              <PauseCircle className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>

                        {product.status !== 'sold_out' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStatusChange(product._id, 'sold_out')}
                            className="px-3 py-1.5 rounded-full border border-km-cream-300 bg-white hover:bg-km-cream-200 text-xs font-bold text-km-ink inline-flex items-center gap-1"
                          >
                            <CheckSquare className="w-3.5 h-3.5 text-km-green-700" />
                            <span>Sold</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label="Edit listing"
                          className="p-2 rounded-full border border-km-green-200 bg-white hover:bg-km-green-50 text-km-green-800"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeleteTarget(product)}
                          aria-label="Delete listing"
                          className="p-2 rounded-full border border-red-200 bg-white hover:bg-red-50 text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =======================================================
          TAB 2: SMOOTH & SIMPLE LIST NEW PRODUCT STUDIO
      ======================================================= */}
      {activeTab === 'add' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handlePublishProduct}
            className="lg:col-span-8 bg-white rounded-3xl border border-km-green-200/90 shadow-km-sm p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-1 border-b border-km-green-100 pb-4">
              <span className="km-eyebrow">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fast Listing Flow</span>
              </span>
              <h2 className="font-heading text-2xl font-bold text-km-ink">
                Publish Fresh Produce to Marketplace
              </h2>
            </div>

            {/* Quick Crop Templates */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-km-ink-muted">
                Quick Fill Crop Template (Optional)
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_CROP_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setNewTitle(preset.title);
                      setNewCategory(preset.category);
                      setNewUnit(preset.unit);
                      setNewPrice(preset.price);
                      if (!newDescription) {
                        setNewDescription(
                          `Fresh 2026 harvest ${preset.title}, sorted and ready for direct farm-gate inspection and COD loading.`
                        );
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-km-cream-100 hover:bg-km-green-100 text-km-ink border border-km-cream-300/80 transition-colors"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-title" className="block text-xs font-bold text-km-ink mb-1.5">
                  Product / Crop Name *
                </label>
                <input
                  id="f-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Super Kernel Basmati Paddy"
                  className="km-input"
                />
              </div>
              <div>
                <label htmlFor="f-cat" className="block text-xs font-bold text-km-ink mb-1.5">
                  Category *
                </label>
                <select
                  id="f-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="km-input"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Unit, Price, Quantity, Min Order */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label htmlFor="f-unit" className="block text-xs font-bold text-km-ink mb-1.5">
                  Unit *
                </label>
                <select
                  id="f-unit"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="km-input"
                >
                  {PRODUCT_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-price" className="block text-xs font-bold text-km-ink mb-1.5">
                  PKR / {newUnit} *
                </label>
                <input
                  id="f-price"
                  type="number"
                  min="1"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="4400"
                  className="km-input"
                />
              </div>
              <div>
                <label htmlFor="f-qty" className="block text-xs font-bold text-km-ink mb-1.5">
                  Total Stock *
                </label>
                <input
                  id="f-qty"
                  type="number"
                  min="1"
                  required
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  placeholder="300"
                  className="km-input"
                />
              </div>
              <div>
                <label htmlFor="f-min" className="block text-xs font-bold text-km-ink mb-1.5">
                  Min Order *
                </label>
                <input
                  id="f-min"
                  type="number"
                  min="1"
                  required
                  value={newMinOrder}
                  onChange={(e) => setNewMinOrder(e.target.value)}
                  placeholder="20"
                  className="km-input"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="f-desc" className="block text-xs font-bold text-km-ink mb-1.5">
                Quality, Grade & Harvest Notes *
              </label>
              <textarea
                id="f-desc"
                rows={3}
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Describe moisture level, harvest date, packaging, and loading access..."
                className="km-input"
              />
            </div>

            {/* Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="f-dist" className="text-xs font-bold text-km-ink">
                    District *
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    className="text-[11px] font-bold text-km-green-700 hover:underline inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" />
                    Detect GPS
                  </button>
                </div>
                <select
                  id="f-dist"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className="km-input"
                >
                  {PAKISTAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="f-addr" className="block text-xs font-bold text-km-ink mb-1.5">
                  Village / Farm Gate Address
                </label>
                <input
                  id="f-addr"
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="e.g. Chak 42, Main GT Road"
                  className="km-input"
                />
              </div>
            </div>

            {/* Photo Upload */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-km-ink">
                  Harvest Photos ({photos.length}/5)
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-km-green-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCategoryPhoto}
                    onChange={(e) => setUseCategoryPhoto(e.target.checked)}
                    className="accent-km-green-700 rounded"
                  />
                  <span>Use Verified Category Photo</span>
                </label>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {previews.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-2xl overflow-hidden border-2 border-km-green-400"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1.5 end-1.5 p-1 rounded-full bg-km-ink/80 text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {photos.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-2xl border-2 border-dashed border-km-green-400 bg-km-green-50/60 hover:bg-km-green-100 flex flex-col items-center justify-center gap-1.5 text-km-green-800 transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                    <span className="text-[11px] font-bold">Add Photo</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            <div className="pt-4 border-t border-km-green-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="km-btn-outline text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingNew}
                className="km-btn-primary px-8 py-3.5 text-sm font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{submittingNew ? 'Publishing...' : 'Publish Live Listing'}</span>
              </button>
            </div>
          </form>

          {/* Live Buyer Preview Card */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl border border-km-green-200/80 p-5 shadow-km-sm space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-km-green-700 block">
                Live Buyer Preview
              </span>
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-km-cream-200">
                {previews[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previews[0]} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Image
                    src={getCategoryFallbackImage(newCategory)}
                    alt="Category preview"
                    fill
                    sizes="360px"
                    className="object-cover"
                  />
                )}
                <span className="absolute top-3 start-3 px-3 py-1 rounded-full bg-white/95 text-km-green-800 text-[11px] font-bold uppercase">
                  {newCategory}
                </span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-km-ink">
                  {newTitle || 'Your Harvest Title'}
                </h3>
                <p className="text-xs text-km-ink-muted flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-km-green-700" />
                  {newDistrict} District
                </p>
              </div>
              <div className="bg-km-cream-100 rounded-2xl p-3.5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] uppercase font-bold text-km-ink-subtle block">
                    Ask Price
                  </span>
                  <span className="km-price text-lg">
                    PKR {Number(newPrice || 0).toLocaleString()}
                  </span>
                  <span className="text-xs text-km-ink-subtle"> / {newUnit}</span>
                </div>
                <div className="text-end">
                  <span className="text-[10px] uppercase font-bold text-km-ink-subtle block">
                    Total Lot Value
                  </span>
                  <span className="font-bold text-sm text-km-green-800 tabular-nums">
                    PKR {(Number(newPrice || 0) * Number(newQuantity || 0)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          TAB 3: INCOMING BUYER BIDS (ACCEPT / DECLINE)
      ======================================================= */}
      {activeTab === 'bids' && (
        <div className="km-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-km-green-100 pb-5">
            <div>
              <h2 className="font-heading text-2xl font-bold text-km-ink">
                Incoming Buyer Bids ({bids.length})
              </h2>
              <p className="text-xs text-km-ink-muted mt-0.5">
                Accept any bid to reveal direct buyer phone details and lock your farm-gate COD deal.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-km-cream-100 p-1 rounded-full border border-km-cream-300/70 text-xs font-bold">
                {(['all', 'pending', 'accepted', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBidStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-full capitalize transition-all ${
                      bidStatusFilter === st
                        ? 'bg-km-ink text-white'
                        : 'text-km-ink-muted hover:text-km-ink'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={loadAllFarmerData}
                aria-label="Refresh bids"
                className="p-2 rounded-full border border-km-green-200 hover:bg-km-green-50 text-km-green-800"
              >
                <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {filteredBids.length === 0 ? (
            <div className="py-16 text-center bg-km-cream-100 border-2 border-dashed border-km-green-300 rounded-3xl p-8 space-y-3">
              <Gavel className="w-10 h-10 text-km-green-700 mx-auto" />
              <h3 className="font-heading text-lg font-bold text-km-ink">
                No bids in this view yet
              </h3>
              <p className="text-sm text-km-ink-muted max-w-md mx-auto">
                As soon as verified commercial buyers bid on your active products, their offers appear here immediately.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBids.map((bid) => {
                const prod = bid.product;
                const isPending = bid.status === 'pending';
                const isAccepted = bid.status === 'accepted';
                const busy = respondingBidId === bid._id;

                return (
                  <div
                    key={bid._id}
                    className={`rounded-3xl border-2 p-5 sm:p-6 transition-all space-y-4 ${
                      isAccepted
                        ? 'border-km-green-500 bg-km-green-50/50'
                        : isPending
                        ? 'border-km-green-200 bg-white shadow-km-sm'
                        : 'border-neutral-200 bg-neutral-50/60 opacity-80'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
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
                          <span className="font-heading font-bold text-base text-km-ink">
                            {prod?.title || 'Harvest Lot'}
                          </span>
                          <span className="text-xs text-km-ink-subtle">
                            · {new Date(bid.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <p className="text-sm text-km-ink-muted">
                          Buyer: <strong className="text-km-ink">{bid.buyer?.name || bid.buyerName}</strong>{' '}
                          ({bid.buyer?.district || bid.buyerDistrict || 'Pakistan'})
                          {bid.buyer?.buyerProfile?.businessName
                            ? ` · ${bid.buyer.buyerProfile.businessName}`
                            : ''}
                        </p>

                        {bid.notes && (
                          <p className="text-xs text-km-ink bg-km-cream-100 px-3.5 py-2 rounded-xl border border-km-cream-300/70 inline-block">
                            “{bid.notes}”
                          </p>
                        )}
                      </div>

                      {/* Price Summary */}
                      <div className="bg-km-cream-100 rounded-2xl px-5 py-3.5 border border-km-cream-300/80 flex items-center gap-6 self-start lg:self-auto">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-km-ink-subtle block">
                            Bid Rate
                          </span>
                          <span className="km-price text-xl">
                            PKR {bid.bidPricePerUnit.toLocaleString()}
                          </span>
                          <span className="text-xs text-km-ink-subtle"> / {prod?.unit || 'unit'}</span>
                        </div>
                        <div className="border-s border-km-cream-300 ps-5">
                          <span className="text-[10px] font-bold uppercase text-km-ink-subtle block">
                            Total Deal ({bid.quantity} {prod?.unit || ''})
                          </span>
                          <span className="font-heading font-black text-xl text-km-ink tabular-nums">
                            PKR {bid.totalAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pending Action Controls */}
                    {isPending && (
                      <div className="pt-4 border-t border-km-green-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
                          <input
                            type="text"
                            value={bidNotesMap[bid._id] || ''}
                            onChange={(e) =>
                              setBidNotesMap((prev) => ({ ...prev, [bid._id]: e.target.value }))
                            }
                            placeholder="Optional reply note (e.g. Ready for morning loading)..."
                            className="km-input py-2 text-xs flex-1"
                          />
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-km-ink-muted whitespace-nowrap cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(markSoldMap[bid._id])}
                              onChange={(e) =>
                                setMarkSoldMap((prev) => ({ ...prev, [bid._id]: e.target.checked }))
                              }
                              className="accent-km-green-700"
                            />
                            Mark Sold Out
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRespondBid(bid._id, 'rejected')}
                            className="px-4 py-2.5 rounded-full border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Decline</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRespondBid(bid._id, 'accepted')}
                            className="km-btn-primary py-2.5 px-6 text-xs font-bold"
                          >
                            <Check className="w-4 h-4" />
                            <span>{busy ? 'Saving...' : 'Accept Bid'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Accepted Direct Buyer Contact */}
                    {isAccepted && (
                      <div className="pt-3 border-t border-km-green-200 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold text-km-green-800">
                          Deal Confirmed — Call buyer directly to schedule farm-gate loading:
                        </span>
                        <a
                          href={`tel:${bid.buyer?.phone || bid.buyerPhone}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-km-green-700 hover:bg-km-green-800 text-white text-sm font-bold shadow-km-sm"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{bid.buyer?.phone || bid.buyerPhone}</span>
                        </a>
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
          TAB 4: FARM PROFILE SETTINGS
      ======================================================= */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl bg-white rounded-3xl border border-km-green-200/90 shadow-km-sm p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-km-green-100 pb-4">
            <h2 className="font-heading text-2xl font-bold text-km-ink">Farm Profile & Verification</h2>
            <p className="text-xs text-km-ink-muted mt-0.5">
              Keep your farm profile updated so commercial mills and buyers trust your harvests.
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
                {PAKISTAN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Farm Size (Acres)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={farmData.farmSizeAcres || ''}
                onChange={(e) =>
                  setFarmData({ ...farmData, farmSizeAcres: parseFloat(e.target.value) || 0 })
                }
                placeholder="e.g. 25"
                className="km-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Farming Experience (Years)</label>
              <input
                type="number"
                min="0"
                value={farmData.experienceYears || ''}
                onChange={(e) =>
                  setFarmData({ ...farmData, experienceYears: parseInt(e.target.value, 10) || 0 })
                }
                placeholder="e.g. 12"
                className="km-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">Primary Crops (comma separated)</label>
              <input
                type="text"
                value={cropsText}
                onChange={(e) => setCropsText(e.target.value)}
                placeholder="Wheat, Basmati Rice, Mangoes"
                className="km-input"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-km-ink mb-1.5">CNIC Number (Optional)</label>
              <input
                type="text"
                value={farmData.cnic || ''}
                onChange={(e) => setFarmData({ ...farmData, cnic: e.target.value })}
                placeholder="35201-1234567-1"
                className="km-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-km-ink mb-1.5">Farm Address / Village</label>
            <textarea
              rows={2}
              value={farmData.farmAddress || ''}
              onChange={(e) => setFarmData({ ...farmData, farmAddress: e.target.value })}
              placeholder="Village, Tehsil, nearest landmark for truck loading"
              className="km-input"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={profileSaving} className="km-btn-primary px-8 py-3 text-sm font-bold">
              <Save className="w-4 h-4" />
              <span>{profileSaving ? 'Saving...' : 'Save Farm Profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-km-green-900/60 backdrop-blur-sm overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-km-lg border border-km-green-200 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-km-green-100 pb-4">
              <h3 className="font-heading text-xl font-bold text-km-ink">Edit Listing</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-2 rounded-full hover:bg-km-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Stock</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Unit</label>
                  <select
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  >
                    {PRODUCT_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Min Order</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editMinOrder}
                    onChange={(e) => setEditMinOrder(e.target.value)}
                    className="km-input py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-km-ink mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as 'active' | 'paused' | 'sold_out')
                    }
                    className="km-input py-2.5 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-km-ink mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="km-input text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="km-btn-outline py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={editSaving} className="km-btn-primary py-2.5 text-xs">
                  <Save className="w-3.5 h-3.5" />
                  <span>{editSaving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-km-green-900/60 backdrop-blur-sm"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-km-lg space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-heading text-xl font-bold text-km-ink">Delete Listing?</h3>
              <p className="text-xs text-km-ink-muted">
                Remove <strong>{deleteTarget.title}</strong> permanently from the marketplace?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="km-btn-outline py-2.5 px-6 text-xs"
              >
                Keep It
              </button>
              <button
                type="button"
                disabled={actionLoading === deleteTarget._id}
                onClick={handleConfirmDelete}
                className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                {actionLoading === deleteTarget._id ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FarmerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-9 h-9 border-4 border-km-green-700 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <FarmerAdminContent />
    </Suspense>
  );
}
