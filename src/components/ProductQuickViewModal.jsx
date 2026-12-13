import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  Check,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Clock,
} from 'lucide-react';

function getVarLabel(variation, lang) {
  if (!variation) return '';
  return lang === 'en'
    ? variation.labelEn || variation.label
    : variation.labelBn || variation.label;
}

export default function ProductQuickViewModal({
  product,
  t,
  lang,
  onClose,
  onAddToCart,
  onDirectOrder,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedIdx(0);
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const activeVariation = product.variations[selectedIdx] || product.variations[0];
  const primaryName = lang === 'bn' ? product.nameBn : product.nameEn;
  const secondaryName = lang === 'bn' ? product.nameEn : product.nameBn;
  const description = lang === 'bn' ? product.descriptionBn : product.descriptionEn;
  const benefits = lang === 'bn' ? product.benefitsBn : product.benefitsEn;
  const deliveryNote = lang === 'bn' ? product.deliveryNoteBn : product.deliveryNoteEn;

  const discountPercent =
    activeVariation?.oldPrice && activeVariation.oldPrice > activeVariation.price
      ? Math.round(
          ((activeVariation.oldPrice - activeVariation.price) / activeVariation.oldPrice) * 100
        )
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={primaryName}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in-scale relative w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto">
          {/* Left Gradient Studio Framed Image */}
          <div className="md:col-span-5 relative bg-gradient-to-br from-[#0A1F3D] via-[#0F3966] to-[#0D626A] p-6 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[250px] bg-white p-2.5 rounded-xl border border-white/25 shadow-lg">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                <img
                  src={product.image}
                  alt={primaryName}
                  className="w-full h-full object-cover"
                />
              </div>
              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white text-[11px] font-extrabold">
                  -{discountPercent}% {t.shop.saveBadge}
                </span>
              )}
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/12 border border-white/20 text-white text-xs font-semibold">
              {product.comingSoon ? (
                <>
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t.shop.comingSoon}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>{product.inStock ? t.shop.inStock : t.shop.outOfStock}</span>
                </>
              )}
            </div>
          </div>

          {/* Right Product Details */}
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E5A6F] mb-1">
              {t.shop.categoryLabels[product.category] || product.category}
            </span>

            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
              {primaryName}
            </h2>
            <p className="text-xs text-slate-500 font-medium mb-3">{secondaryName}</p>

            {/* Price */}
            <div className="flex items-baseline gap-2.5 mb-4">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] tabular-nums">
                ৳{activeVariation?.price * quantity}
              </span>
              {activeVariation?.oldPrice > activeVariation?.price && (
                <span className="text-sm sm:text-base text-slate-400 line-through font-medium tabular-nums">
                  ৳{activeVariation.oldPrice * quantity}
                </span>
              )}
            </div>

            {deliveryNote && (
              <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider">
                    {t.shop.deliveryNoteTitle}
                  </span>
                  <span>{deliveryNote}</span>
                </div>
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">{description}</p>

            {benefits && benefits.length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                  {t.shop.keyBenefits}
                </h4>
                <ul className="space-y-1.5">
                  {benefits.map((benefit, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700"
                    >
                      <Check className="w-4 h-4 text-[#0D6E72] shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Variation & Quantity Selectors */}
            <div className="space-y-3 pt-3.5 border-t border-slate-100 mt-auto">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  {t.shop.selectVariation}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variations.map((v, idx) => (
                    <button
                      key={v.id || v.label}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
                        idx === selectedIdx
                          ? 'bg-gradient-to-r from-[#0D2B52] to-[#0E666E] text-white border-transparent shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {getVarLabel(v, lang)} — ৳{v.price}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{t.shop.quantity}</span>
                <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {product.comingSoon ? (
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 font-bold text-xs sm:text-sm cursor-not-allowed"
                >
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>{t.shop.comingSoonNote || t.shop.comingSoon}</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => {
                      onAddToCart(product, activeVariation, quantity);
                      onClose();
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 font-bold text-xs sm:text-sm transition-colors disabled:opacity-50"
                  >
                    <ShoppingCart className="w-4 h-4 text-[#0F4C81]" />
                    <span>{t.shop.addToCart}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => {
                      onClose();
                      onDirectOrder(product, activeVariation, quantity);
                    }}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D97706] hover:from-[#DC4C06] hover:to-[#C26A04] text-white font-extrabold text-xs sm:text-sm shadow-xs transition-all disabled:opacity-50"
                  >
                    <span>{t.shop.orderNow}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
