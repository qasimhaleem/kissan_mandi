'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, CheckCircle2, ArrowRight, Package, Gavel } from 'lucide-react';
import { Product } from '@/lib/types';
import { resolveImageUrl } from '@/lib/api';

const CATEGORY_FALLBACK: Record<string, string> = {
  vegetables: '/images/produce-vegetables.jpg',
  fruits: '/images/produce-fruits.jpg',
  grains: '/images/produce-grains.jpg',
  pulses: '/images/produce-grains.jpg',
  oilseeds: '/images/produce-grains.jpg',
  cotton: '/images/tractor-farmland.jpg',
  sugarcane: '/images/km-hero-main.jpg',
  fodder: '/images/km-about-fields.jpg',
};

export function getCategoryFallbackImage(category?: string): string {
  if (!category) return '/images/km-marketplace-harvest.jpg';
  return CATEGORY_FALLBACK[category.toLowerCase()] || '/images/km-marketplace-harvest.jpg';
}

interface ProductCardProps {
  product: Product;
  ctaLabel?: string;
  href?: string;
  onAction?: (product: Product) => void;
}

export default function ProductCard({
  product,
  ctaLabel,
  href = '/marketplace#auth',
  onAction,
}: ProductCardProps) {
  const fallbackSrc = getCategoryFallbackImage(product.category);
  const initialSrc = product.images?.[0]
    ? resolveImageUrl(product.images[0])
    : fallbackSrc;

  const [imgSrc, setImgSrc] = useState(initialSrc);

  const mediaContent = (
    <div className="relative aspect-[4/3] w-full bg-km-cream-200 overflow-hidden">
      <Image
        src={imgSrc}
        alt={`${product.title} — ${product.location?.district || 'Pakistan'}`}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        onError={() => setImgSrc(fallbackSrc)}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-80" />
      <div className="absolute top-3 start-3 flex items-center gap-2">
        <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-km-green-800 text-[11px] font-bold uppercase tracking-wider shadow-km-sm">
          {product.category}
        </span>
      </div>
      {(product.bidsCount || 0) > 0 ? (
        <div className="absolute top-3 end-3">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-km-ink/90 text-white text-[11px] font-bold shadow-km-sm">
            <Gavel className="w-3 h-3 text-km-green-300" />
            <span>{product.bidsCount} Bids</span>
          </span>
        </div>
      ) : (
        <div className="absolute top-3 end-3">
          <span className="px-2.5 py-1 rounded-full bg-km-green-700 text-white text-[11px] font-bold shadow-km-sm">
            Live
          </span>
        </div>
      )}
    </div>
  );

  return (
    <article className="group bg-white rounded-3xl border border-km-green-200/80 shadow-km-sm hover:shadow-km-lg hover:border-km-green-400 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between">
      <div>
        {onAction ? (
          <button
            type="button"
            onClick={() => onAction(product)}
            className="block w-full text-start"
          >
            {mediaContent}
          </button>
        ) : (
          <Link href={href} className="block">
            {mediaContent}
          </Link>
        )}

        <div className="p-5 space-y-3.5">
          <div>
            <h3 className="font-heading text-lg font-bold text-km-ink group-hover:text-km-green-700 transition-colors line-clamp-1">
              {product.title}
            </h3>
            <div className="flex items-center gap-1.5 text-xs font-medium text-km-ink-muted mt-1">
              <MapPin className="w-3.5 h-3.5 text-km-green-600 flex-shrink-0" />
              <span>{product.location?.district || 'Pakistan'} District</span>
            </div>
          </div>

          <div className="bg-km-cream-100 rounded-2xl p-3.5 border border-km-cream-300/60 flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-km-ink-subtle block">
                {product.highestBid && product.highestBid > 0 ? 'Top Bid' : 'Ask Price'}
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="km-price text-xl">
                  PKR {(product.highestBid && product.highestBid > 0 ? product.highestBid : product.price).toLocaleString()}
                </span>
                <span className="text-xs font-medium text-km-ink-subtle">
                  / {product.unit}
                </span>
              </div>
            </div>

            <div className="text-end">
              <span className="text-[11px] font-bold uppercase tracking-wider text-km-ink-subtle block">
                Volume
              </span>
              <div className="flex items-center justify-end gap-1 text-sm font-bold text-km-ink mt-0.5 tabular-nums">
                <Package className="w-3.5 h-3.5 text-km-green-600" />
                <span>
                  {product.quantity.toLocaleString()} {product.unit}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-km-ink-muted">
            <span>
              Min:{' '}
              <strong className="text-km-ink font-semibold tabular-nums">
                {product.minOrder} {product.unit}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 text-km-green-800 font-semibold truncate max-w-[140px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-km-green-600 flex-shrink-0" />
              <span className="truncate">{product.farmer?.name || 'Verified Farmer'}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-1">
        {onAction ? (
          <button
            type="button"
            onClick={() => onAction(product)}
            className="w-full km-btn-primary py-2.5 text-sm"
          >
            <span>{ctaLabel || 'Inspect & Place Bid'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        ) : (
          <Link href={href} className="w-full km-btn-primary py-2.5 text-sm">
            <span>{ctaLabel || 'View on Marketplace'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </article>
  );
}
