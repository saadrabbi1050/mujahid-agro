import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  PackageSearch,
  Truck,
  CheckCircle2,
  Star,
} from 'lucide-react';

export default function Hero({ t, lang, featuredProduct, onQuickView, onOpenTrack }) {
  const scrollToShop = () => {
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const microSignals =
    lang === 'bn'
      ? [
          '১০০% ল্যাব-পরীক্ষিত বিশুদ্ধতা',
          '৬৪ জেলায় ক্যাশ অন ডেলিভারি',
          'ঢাকায় ২৪ ঘণ্টায় এক্সপ্রেস ডেলিভারি',
          'পণ্য দেখে টাকা পরিশোধের সুবিধা',
        ]
      : [
          '100% Lab-Tested Purity',
          'Cash on Delivery — 64 Districts',
          '24h Dhaka Express Delivery',
          'Open-Box Inspection Before Paying',
        ];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F2F6F3] via-[#FAFAF7] to-[#FAFAF7]"
    >
      {/* Subtle Ambient Organic Radial Accents */}
      <div className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-brand-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-24 w-[420px] h-[420px] rounded-full bg-honey-200/35 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-200/80 shadow-xs text-brand-800 text-xs sm:text-[13px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-honey-500 shrink-0" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.12] text-brand-950">
              {t.hero.headline}
            </h1>

            <p className="text-[#4B5F55] text-sm sm:text-base lg:text-[17px] max-w-xl leading-relaxed font-medium">
              {t.hero.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToShop}
                className="group inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full bg-brand-900 hover:bg-brand-950 text-white font-bold text-sm sm:text-base shadow-float transition-all active:scale-95"
              >
                <span>{t.hero.ctaPrimary}</span>
                <span className="w-8 h-8 rounded-full bg-honey-400 text-brand-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenTrack}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-brand-50 border border-brand-200/90 text-brand-900 font-bold text-sm sm:text-base shadow-xs transition-all"
              >
                <PackageSearch className="w-4 h-4 text-brand-700" />
                <span>{t.hero.ctaSecondary}</span>
              </button>
            </div>

            {/* Clean Executive Trust Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-brand-900/10 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-900">
                  {t.hero.stat1Value}
                </p>
                <p className="text-[11px] sm:text-xs text-[#576B61] font-semibold mt-0.5">
                  {t.hero.stat1Label}
                </p>
              </div>
              <div className="border-l border-brand-900/10 pl-4">
                <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-900">
                  {t.hero.stat2Value}
                </p>
                <p className="text-[11px] sm:text-xs text-[#576B61] font-semibold mt-0.5">
                  {t.hero.stat2Label}
                </p>
              </div>
              <div className="border-l border-brand-900/10 pl-4">
                <p className="inline-flex items-baseline gap-0.5 tracking-tight text-honey-600">
                  <span className="text-2xl sm:text-3xl font-extrabold">{t.hero.stat3Value}</span>
                  <span className="text-xs sm:text-sm font-bold text-honey-600/70">
                    {t.hero.stat3Suffix}
                  </span>
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-honey-500 fill-current self-center ml-1 shrink-0" />
                </p>
                <p className="text-[11px] sm:text-xs text-[#576B61] font-semibold mt-0.5">
                  {t.hero.stat3Label}
                </p>
              </div>
            </div>
          </div>

          {/* Right Signature Botanical Showcase Card */}
          <div className="lg:col-span-5">
            {featuredProduct && (
              <div className="relative">
                <div
                  onClick={() => onQuickView(featuredProduct)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onQuickView(featuredProduct);
                  }}
                  className="group relative bg-gradient-to-br from-brand-900 via-brand-950 to-[#061811] rounded-[28px] p-4 sm:p-5 shadow-float border border-brand-800/80 cursor-pointer transition-all hover:shadow-2xl"
                >
                  {/* Warm Honey Glow Accent Inside Card */}
                  <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-honey-400/20 blur-2xl" />

                  <div className="relative aspect-[4/3] sm:aspect-square rounded-[20px] overflow-hidden bg-[#F5F3EE]">
                    <img
                      src={featuredProduct.image}
                      alt={lang === 'bn' ? featuredProduct.nameBn : featuredProduct.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-950/90 backdrop-blur-md text-honey-300 text-xs font-bold shadow-sm border border-white/10">
                      <ShieldCheck className="w-3.5 h-3.5 text-honey-400" />
                      <span>{t.hero.featuredCardBadge}</span>
                    </div>

                    <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-brand-950 shadow-sm">
                      <Star className="w-3.5 h-3.5 text-honey-500 fill-current shrink-0" />
                      <span className="text-xs font-extrabold leading-none">
                        {lang === 'bn' ? '৫.০' : '5.0'}
                      </span>
                      <span className="text-[10px] font-bold text-[#6B7F75] leading-none">
                        {lang === 'bn' ? '/৫' : '/5'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 px-1">
                    <div>
                      <p className="text-[11px] font-semibold text-brand-300 uppercase tracking-wider">
                        {lang === 'bn' ? featuredProduct.nameEn : featuredProduct.nameBn}
                      </p>
                      <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                        {lang === 'bn' ? featuredProduct.nameBn : featuredProduct.nameEn}
                      </h2>
                    </div>
                    <div className="text-right shrink-0 flex items-center gap-2">
                      {t.hero.featuredCardOldPrice && (
                        <span className="text-xs sm:text-sm font-bold text-brand-300/80 line-through">
                          {t.hero.featuredCardOldPrice}
                        </span>
                      )}
                      <span className="inline-flex items-center px-3.5 py-2 rounded-xl bg-honey-400 text-brand-950 font-extrabold text-sm sm:text-base shadow-sm">
                        {t.hero.featuredCardPrice}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sleek Docked Delivery Assurance Pill (Zero Overlap) */}
                <div className="mt-3.5 flex items-center justify-between gap-3 bg-white border border-brand-200/80 rounded-2xl px-4 py-3 shadow-soft">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-800 border border-brand-100 flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div className="leading-tight">
                      <p className="text-xs font-extrabold text-brand-950">
                        {lang === 'bn' ? 'দ্রুত হোম ডেলিভারি' : 'Express Home Delivery'}
                      </p>
                      <p className="text-[11px] font-semibold text-[#576B61]">
                        {lang === 'bn'
                          ? 'ঢাকার ভেতরে ৳৭০ • সারা দেশে ৳১৩০'
                          : 'Inside Dhaka ৳70 • Nationwide ৳130'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                    COD
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Micro-Trust Strip */}
      <div className="border-y border-brand-900/[0.07] bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {microSignals.map((label) => (
              <div
                key={label}
                className="flex items-center justify-center sm:justify-start gap-2 text-[11px] sm:text-xs font-bold text-brand-900"
              >
                <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />
                <span className="truncate">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
