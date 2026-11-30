import React, { useState } from 'react';
import { ShoppingCart, Zap, Eye, MapPin, Check, Clock } from 'lucide-react';

export default function ProductCard({
  product,
  t,
  lang,
  onAddToCart,
  onDirectOrder,
  onQuickView,
}) {
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const safeIdx = selectedVarIdx < product.variations.length ? selectedVarIdx : 0;
  const activeVariation = product.variations[safeIdx] || product.variations[0];
  const isComingSoon = Boolean(product.comingSoon);
  const canOrder = product.inStock && !isComingSoon;

  const primaryName = lang === 'bn' ? product.nameBn : product.nameEn;
  const secondaryName = lang === 'bn' ? product.nameEn : product.nameBn;
  const deliveryNote = lang === 'bn' ? product.deliveryNoteBn : product.deliveryNoteEn;

  const discountPercent =
    activeVariation?.oldPrice && activeVariation.oldPrice > activeVariation.price
      ? Math.round(
          ((activeVariation.oldPrice - activeVariation.price) / activeVariation.oldPrice) * 100
        )
      : 0;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!canOrder || !activeVariation) return;
    onAddToCart(product, activeVariation, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleDirectOrder = (e) => {
    e.stopPropagation();
    if (!canOrder || !activeVariation) return;
    onDirectOrder(product, activeVariation, 1);
  };

  return (
    <article
      className={`group bg-white rounded-[22px] border shadow-soft transition-all duration-300 flex flex-col overflow-hidden ${
        isComingSoon
          ? 'border-[#E6EDE9]/80 opacity-95'
          : 'border-[#DCEAE2] hover:border-brand-300 hover:shadow-card-hover hover:-translate-y-1'
      }`}
    >
      {/* Product Gallery Image */}
      <div
        onClick={() => onQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onQuickView(product);
        }}
        className="relative aspect-square bg-[#F4F5F0] overflow-hidden cursor-pointer"
      >
        <img
          src={product.image}
          alt={primaryName}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            !product.inStock ? 'grayscale opacity-70' : isComingSoon ? 'opacity-80 saturate-[0.85]' : ''
          }`}
        />

        {isComingSoon && (
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/35 via-transparent to-transparent pointer-events-none" />
        )}

        {/* Top Left Status / Discount Pill */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isComingSoon ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-950/90 backdrop-blur-sm text-honey-300 text-[10px] sm:text-[11px] font-extrabold shadow-sm border border-white/10">
              <Clock className="w-3 h-3" />
              <span>{t.shop.comingSoon}</span>
            </span>
          ) : (
            <>
              {discountPercent > 0 && product.inStock && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-[11px] font-extrabold shadow-sm tracking-wide">
                  -{discountPercent}% {t.shop.saveBadge}
                </span>
              )}
              {!product.inStock && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-950/90 text-white text-[10px] sm:text-xs font-bold">
                  {t.shop.outOfStock}
                </span>
              )}
            </>
          )}
        </div>

        {/* Top Right Quick View Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          aria-label={t.shop.viewDetails}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-brand-900 text-brand-900 hover:text-white flex items-center justify-center shadow-sm backdrop-blur-sm transition-all"
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Category Pill Bottom Left */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-md text-[10px] font-bold text-brand-900 border border-brand-900/10 shadow-xs">
          {t.shop.categoryLabels[product.category] || product.category}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        <div
          onClick={() => onQuickView(product)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onQuickView(product);
          }}
          className="cursor-pointer mb-2.5"
        >
          <h3 className="text-sm sm:text-[15px] font-extrabold text-brand-950 group-hover:text-brand-700 transition-colors line-clamp-1 tracking-tight">
            {primaryName}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#64786E] font-medium line-clamp-1 mt-0.5">
            {secondaryName}
          </p>
        </div>

        {/* Optional Delivery Note */}
        {deliveryNote && (
          <div className="mb-2.5 inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-xl bg-honey-50 border border-honey-200/80 text-honey-700 text-[10px] sm:text-[11px] font-semibold leading-tight">
            <MapPin className="w-3.5 h-3.5 text-honey-600 shrink-0 mt-0.5" />
            <span>{deliveryNote}</span>
          </div>
        )}

        {/* Variation Selector Pills */}
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {product.variations.map((variation, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={variation.id || variation.label}
                type="button"
                onClick={() => setSelectedVarIdx(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border transition-all ${
                  isSelected
                    ? isComingSoon
                      ? 'bg-[#E6EFEA] text-brand-900 border-brand-200'
                      : 'bg-brand-900 text-white border-brand-900 shadow-xs'
                    : 'bg-[#F4F6F4] text-[#3B4F45] border-[#E1EAE5] hover:border-brand-400 hover:bg-brand-50'
                }`}
              >
                {variation.label}
              </button>
            );
          })}
        </div>

        {/* Price & Action Footer */}
        <div className="mt-auto pt-2 border-t border-[#F0F4F1]">
          <div className="flex items-baseline gap-2 mb-3">
            <span
              className={`text-lg sm:text-[21px] font-extrabold tabular-nums ${
                isComingSoon ? 'text-[#5C7066]' : 'text-brand-950'
              }`}
            >
              ৳{activeVariation?.price}
            </span>
            {activeVariation?.oldPrice > activeVariation?.price && (
              <span className="text-xs sm:text-sm text-[#8B9D94] line-through font-semibold tabular-nums">
                ৳{activeVariation.oldPrice}
              </span>
            )}
          </div>

          {isComingSoon ? (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-[#F2F6F4] text-[#4C6257] border border-[#DCE7E1] cursor-not-allowed"
            >
              <Clock className="w-3.5 h-3.5 text-honey-600 shrink-0" />
              <span>{t.shop.comingSoon}</span>
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
              <button
                type="button"
                disabled={!canOrder}
                onClick={handleAdd}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                  justAdded
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-brand-50 hover:bg-brand-100 text-brand-900 border-brand-200/90'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.shop.addedToast}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.shop.addToCart}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!canOrder}
                onClick={handleDirectOrder}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold bg-brand-900 hover:bg-brand-950 text-white shadow-xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-3.5 h-3.5 text-honey-400 shrink-0" />
                <span className="truncate">{t.shop.orderNow}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
