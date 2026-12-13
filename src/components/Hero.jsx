import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Truck,
  Check,
  ShoppingCart,
  Star,
  Banknote,
  Eye,
} from 'lucide-react';

function getVariationLabel(variation, lang) {
  if (!variation) return '';
  return lang === 'en'
    ? variation.labelEn || variation.label
    : variation.labelBn || variation.label;
}

export default function Hero({
  t,
  lang,
  featuredProduct,
  onAddToCart,
  onDirectOrder,
  onQuickView,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const variations = featuredProduct?.variations || [];
  const safeIdx = selectedIdx < variations.length ? selectedIdx : 0;
  const activeVariation = variations[safeIdx] || variations[0] || null;

  useEffect(() => {
    setSelectedIdx(0);
  }, [featuredProduct?.id]);

  const discountPercent =
    activeVariation?.oldPrice && activeVariation.oldPrice > activeVariation.price
      ? Math.round(
          ((activeVariation.oldPrice - activeVariation.price) / activeVariation.oldPrice) * 100
        )
      : 0;

  const productName = featuredProduct
    ? lang === 'bn'
      ? featuredProduct.nameBn
      : featuredProduct.nameEn
    : t.hero.headline;

  const productDesc = featuredProduct
    ? lang === 'bn'
      ? featuredProduct.descriptionBn
      : featuredProduct.descriptionEn
    : t.hero.subheadline;

  const highlights = featuredProduct
    ? (lang === 'bn' ? featuredProduct.benefitsBn : featuredProduct.benefitsEn)?.slice(0, 3) || []
    : [];

  const handleHeroAdd = () => {
    if (!featuredProduct || !activeVariation) return;
    onAddToCart?.(featuredProduct, activeVariation, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1300);
  };

  const handleHeroOrder = () => {
    if (!featuredProduct || !activeVariation) return;
    onDirectOrder?.(featuredProduct, activeVariation, 1);
  };

  const assurances =
    lang === 'bn'
      ? [
          { title: '৬৪ জেলায় হোম ডেলিভারি', sub: 'ঢাকায় ৳৭০ • ঢাকার বাইরে ৳১৩০', icon: Truck },
          { title: 'ক্যাশ অন ডেলিভারি', sub: 'পণ্য হাতে পেয়ে দেখে পেমেন্ট', icon: Banknote },
          { title: '১০০% বিষমুক্ত ও নিরাপদ', sub: 'রান্নাঘর ও ঘরের জন্য ঝুঁকিমুক্ত', icon: ShieldCheck },
          { title: '৫.০/৫ ক্রেতা সন্তুষ্টি', sub: 'শত শত পরিবারের আস্থার পণ্য', icon: Star },
        ]
      : [
          { title: '64 Districts Delivery', sub: 'Dhaka ৳70 • Outside ৳130', icon: Truck },
          { title: 'Cash on Delivery', sub: 'Inspect parcel before paying', icon: Banknote },
          { title: '100% Poison-Free', sub: 'Safe around kids & kitchens', icon: ShieldCheck },
          { title: '5.0/5 Buyer Rating', sub: 'Trusted across Bangladesh', icon: Star },
        ];

  return (
    <section
      id="home"
      className="pt-5 pb-8 sm:pt-8 sm:pb-10 bg-gradient-to-b from-[#E5EFFA] via-[#EFF5FC] to-[#F4F7FB]"
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 space-y-4 sm:space-y-5">
        {/* Main Flagship Product Showcase Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-[0_14px_38px_-14px_rgba(11,31,58,0.12)]">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Studio Visual Column — Rich Gradient Backdrop + Balanced Sharp Frame */}
            <div className="md:col-span-5 bg-gradient-to-br from-[#0A1F3D] via-[#0F3966] to-[#0D626A] p-4 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
              {featuredProduct && (
                <>
                  <div
                    onClick={() => onQuickView?.(featuredProduct)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onQuickView?.(featuredProduct);
                    }}
                    className="group relative w-full max-w-[270px] sm:max-w-[305px] lg:max-w-[320px] bg-white/95 p-2 rounded-xl border border-white/25 shadow-[0_16px_32px_-10px_rgba(0,0,0,0.35)] cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                      <img
                        src={featuredProduct.image}
                        alt={productName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    {discountPercent > 0 && (
                      <span className="absolute top-4 left-4 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white text-[11px] font-extrabold shadow-xs">
                        -{discountPercent}% {t.shop.saveBadge}
                      </span>
                    )}
                  </div>

                  {/* Subtle Caption Under Framed Photo */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-sky-100/90">
                    <span className="inline-flex items-center gap-1 font-bold text-white">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                      <span>{lang === 'bn' ? '৫.০/৫' : '5.0/5'}</span>
                    </span>
                    <span className="text-white/30">•</span>
                    <span className="font-medium">
                      {lang === 'bn' ? 'অরিজিনাল স্টিল নেট খাঁচা' : 'Galvanized Steel Mesh'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickView?.(featuredProduct)}
                      className="inline-flex items-center gap-1 text-amber-300 font-semibold hover:underline ml-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Right Buy Column */}
            <div className="md:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-center bg-white">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-sky-50 to-teal-50 text-[#0E5470] border border-sky-200/80 text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                  <span>{t.shop.inStock}</span>
                </span>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-md">
                  {lang === 'bn' ? 'বেস্টসেলার হোম সলিউশন' : 'Bestselling Home Solution'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-slate-900 leading-snug">
                {productName}
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {productDesc}
              </p>

              {/* Key Bullet Points */}
              {highlights.length > 0 && (
                <ul className="mt-3.5 space-y-1.5">
                  {highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 font-medium"
                    >
                      <Check className="w-4 h-4 text-[#0D6E72] shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Size / Variation Selector (ছোট খাঁচা vs বড় খাঁচা) */}
              {variations.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800">
                      {lang === 'bn' ? 'খাঁচার সাইজ বেছে নিন:' : 'Select Cage Size:'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {lang === 'bn' ? 'ক্যাশ অন ডেলিভারি সুবিধা' : 'Cash on Delivery Available'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {variations.map((v, idx) => {
                      const isSelected = idx === safeIdx;
                      const vLabel = getVariationLabel(v, lang);
                      return (
                        <button
                          key={v.id || v.label}
                          type="button"
                          onClick={() => setSelectedIdx(idx)}
                          className={`relative flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'border-[#0F4C81] bg-gradient-to-br from-[#EFF6FF] to-[#EAF8F7] ring-1 ring-[#0F4C81] shadow-2xs'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'border-[#0F4C81] bg-gradient-to-br from-[#0D2B52] to-[#0D6E72]'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {vLabel}
                            </span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block text-sm sm:text-base font-extrabold text-[#0D3B66] tabular-nums leading-tight">
                              ৳{v.price}
                            </span>
                            {v.oldPrice > v.price && (
                              <span className="block text-[11px] text-slate-400 line-through font-medium tabular-nums leading-none">
                                ৳{v.oldPrice}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Primary Gradient Direct Order & Add to Cart Actions */}
              {activeVariation && (
                <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleHeroOrder}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] hover:from-[#DC4C06] hover:to-[#C26A04] text-white font-extrabold text-sm shadow-[0_10px_22px_-6px_rgba(234,88,12,0.45)] transition-all active:scale-[0.99]"
                  >
                    <span>
                      {t.hero.ctaPrimary} — ৳{activeVariation.price}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleHeroAdd}
                    className={`sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold transition-all active:scale-[0.99] ${
                      justAdded
                        ? 'bg-teal-600 border-teal-600 text-white'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t.shop.addedToast}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 text-[#0F4C81]" />
                        <span>{t.shop.addToCart}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean 4-Column Assurance Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {assurances.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-3 flex items-start gap-2.5 shadow-2xs"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EBF4FF] to-[#E6F7F5] border border-sky-200/60 text-[#0F4C81] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
