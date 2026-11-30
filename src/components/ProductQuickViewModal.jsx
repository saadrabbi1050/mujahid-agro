import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  Zap,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Clock,
} from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={primaryName}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in-scale relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-stone-100 text-stone-700 flex items-center justify-center shadow-sm border border-stone-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 overflow-y-auto">
          {/* Left Image */}
          <div className="relative bg-stone-100 aspect-square md:aspect-auto md:min-h-[420px]">
            <img
              src={product.image}
              alt={primaryName}
              className="w-full h-full object-cover"
            />
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold shadow-sm">
                -{discountPercent}% {t.shop.saveBadge}
              </span>
            )}
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-brand-900 text-xs font-bold shadow-sm">
              {product.comingSoon ? (
                <>
                  <Clock className="w-4 h-4 text-honey-600" />
                  <span>{t.shop.comingSoon}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-brand-700" />
                  <span>{product.inStock ? t.shop.inStock : t.shop.outOfStock}</span>
                </>
              )}
            </div>
          </div>

          {/* Right Product Details */}
          <div className="p-5 sm:p-6 flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-1">
              {t.shop.categoryLabels[product.category] || product.category}
            </span>

            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 leading-tight">
              {primaryName}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mb-3">{secondaryName}</p>

            {/* Price */}
            <div className="flex items-baseline gap-2.5 mb-4">
              <span className="text-2xl sm:text-3xl font-extrabold text-brand-900">
                ৳{activeVariation?.price * quantity}
              </span>
              {activeVariation?.oldPrice > activeVariation?.price && (
                <span className="text-base text-stone-400 line-through font-medium">
                  ৳{activeVariation.oldPrice * quantity}
                </span>
              )}
            </div>

            {/* Delivery Note Banner */}
            {deliveryNote && (
              <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-amber-700">
                    {t.shop.deliveryNoteTitle}
                  </span>
                  <span>{deliveryNote}</span>
                </div>
              </div>
            )}

            {/* Description */}
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
              {description}
            </p>

            {/* Benefits */}
            {benefits && benefits.length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-2">
                  {t.shop.keyBenefits}
                </h4>
                <ul className="space-y-1.5">
                  {benefits.map((benefit, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-stone-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Variation & Quantity Selectors */}
            <div className="space-y-3 pt-3 border-t border-stone-100 mt-auto">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  {t.shop.selectVariation}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variations.map((v, idx) => (
                    <button
                      key={v.id || v.label}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        idx === selectedIdx
                          ? 'bg-brand-900 text-white border-brand-900 shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-brand-400'
                      }`}
                    >
                      {v.label} — ৳{v.price}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-700">{t.shop.quantity}</span>
                <div className="inline-flex items-center border border-stone-200 rounded-xl bg-stone-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-stone-600 hover:text-brand-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-stone-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-stone-600 hover:text-brand-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              {product.comingSoon ? (
                <div className="pt-2">
                  <div className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-brand-50 border border-brand-200 text-brand-900 text-xs sm:text-sm font-bold">
                    <Clock className="w-4 h-4 text-honey-600 shrink-0" />
                    <span>{t.shop.comingSoonNote}</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => {
                      onAddToCart(product, activeVariation, quantity);
                      onClose();
                    }}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-brand-50 hover:bg-brand-100 text-brand-900 border border-brand-200 transition-colors disabled:opacity-50"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{t.shop.addToCart}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => {
                      onDirectOrder(product, activeVariation, quantity);
                      onClose();
                    }}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-brand-900 hover:bg-brand-800 text-white shadow-sm transition-colors disabled:opacity-50"
                  >
                    <Zap className="w-4 h-4 text-honey-400" />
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
