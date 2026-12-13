import React, { useState } from 'react';
import { ShoppingCart, Eye, MapPin, Check, Clock } from 'lucide-react';

function getVarLabel(variation, lang) {
  if (!variation) return '';
  return lang === 'en'
    ? variation.labelEn || variation.label
    : variation.labelBn || variation.label;
}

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
      className={`group bg-white rounded-xl border transition-all duration-200 flex flex-col overflow-hidden ${
        isComingSoon
          ? 'border-slate-200/80 opacity-90'
          : 'border-slate-200 hover:border-sky-300 hover:shadow-[0_12px_28px_-10px_rgba(11,31,58,0.12)]'
      }`}
    >
      {/* Compact Framed Studio Image Area */}
      <div
        onClick={() => onQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onQuickView(product);
        }}
        className={`relative p-2.5 sm:p-3 border-b border-slate-100 flex items-center justify-center cursor-pointer ${
          isComingSoon
            ? 'bg-gradient-to-br from-slate-100 to-slate-200/60'
            : 'bg-gradient-to-br from-[#EAF2FB] via-[#F1F7FD] to-[#E6F4F5]'
        }`}
      >
        <div className="w-full max-w-[240px] aspect-[4/3] rounded-lg overflow-hidden bg-white border border-slate-200/80 shadow-2xs">
          <img
            src={product.image}
            alt={primaryName}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
              !product.inStock
                ? 'grayscale opacity-70'
                : isComingSoon
                  ? 'opacity-80 saturate-[0.85]'
                  : ''
            }`}
          />
        </div>

        {/* Top Left Status / Discount Tag */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {isComingSoon ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 text-[10px] font-bold shadow-2xs">
              <Clock className="w-3 h-3" />
              <span>{t.shop.comingSoon}</span>
            </span>
          ) : (
            <>
              {discountPercent > 0 && product.inStock && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white text-[10px] font-extrabold shadow-2xs">
                  -{discountPercent}% {t.shop.saveBadge}
                </span>
              )}
              {!product.inStock && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10px] font-bold">
                  {t.shop.outOfStock}
                </span>
              )}
            </>
          )}
        </div>

        {/* Top Right Quick View Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          aria-label={t.shop.viewDetails}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-md bg-white hover:bg-[#0F3460] text-slate-700 hover:text-white border border-slate-200 flex items-center justify-center transition-colors shadow-2xs"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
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
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0E5A6F] mb-0.5">
            {t.shop.categoryLabels[product.category] || product.category}
          </span>
          <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900 group-hover:text-[#0F3D6E] transition-colors line-clamp-1">
            {primaryName}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium line-clamp-1">{secondaryName}</p>
        </div>

        {deliveryNote && (
          <div className="mb-2.5 inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-800 text-[10px] sm:text-[11px] font-semibold leading-tight">
            <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
            <span>{deliveryNote}</span>
          </div>
        )}

        {/* Variation Selector */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {product.variations.map((variation, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={variation.id || variation.label}
                type="button"
                onClick={() => setSelectedVarIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold border transition-all ${
                  isSelected
                    ? isComingSoon
                      ? 'bg-slate-200 text-slate-800 border-slate-300'
                      : 'bg-gradient-to-r from-[#0D2B52] to-[#0E666E] text-white border-transparent shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                {getVarLabel(variation, lang)}
              </button>
            );
          })}
        </div>

        {/* Price & Actions */}
        <div className="mt-auto pt-2.5 border-t border-slate-100">
          <div className="flex items-baseline gap-2 mb-2.5">
            <span
              className={`text-lg sm:text-xl font-extrabold tabular-nums ${
                isComingSoon ? 'text-slate-500' : 'text-[#0B2545]'
              }`}
            >
              ৳{activeVariation?.price}
            </span>
            {activeVariation?.oldPrice > activeVariation?.price && (
              <span className="text-xs text-slate-400 line-through font-medium tabular-nums">
                ৳{activeVariation.oldPrice}
              </span>
            )}
          </div>

          {isComingSoon ? (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed"
            >
              <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{t.shop.comingSoon}</span>
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={!canOrder}
                onClick={handleAdd}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11px] sm:text-xs font-bold border transition-colors active:scale-[0.98] disabled:opacity-50 ${
                  justAdded
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.shop.addedToast}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5 text-[#0F4C81] shrink-0" />
                    <span className="truncate">{t.shop.addToCart}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!canOrder}
                onClick={handleDirectOrder}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11px] sm:text-xs font-extrabold bg-gradient-to-r from-[#EA580C] to-[#D97706] hover:from-[#DC4C06] hover:to-[#C26A04] text-white shadow-2xs transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <span className="truncate">{t.shop.orderNow}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
