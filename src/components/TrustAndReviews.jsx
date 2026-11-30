import React, { useRef } from 'react';
import {
  Leaf,
  Banknote,
  Truck,
  RefreshCcw,
  Star,
  CheckCircle2,
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Quote,
} from 'lucide-react';
import { CUSTOMER_REVIEWS, STORE_CONFIG } from '../data/initialData';
import BackToTopButton from './BackToTopButton';

export default function TrustAndReviews({ t, lang, onOpenTrack, onOpenAdmin }) {
  const trustIcons = [Leaf, Banknote, Truck, RefreshCcw];
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef(null);

  const handleSecretCopyrightTap = () => {
    tapCountRef.current += 1;
    clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onOpenAdmin();
      return;
    }

    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 2500);
  };

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, আমি মুজাহিদ এগ্রো-র পণ্য সম্পর্কে জানতে চাই।'
      : 'Hello MujahidAgro, I need assistance with an order.'
  )}`;

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Signature Fresh Botanical Trust Promise Section */}
      <section className="relative overflow-hidden py-14 sm:py-20 bg-gradient-to-br from-[#1A5D3E] via-[#21724C] to-[#175337] text-white">
        <div className="pointer-events-none absolute -top-24 right-12 w-80 h-80 rounded-full bg-honey-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 w-80 h-80 rounded-full bg-brand-400/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-[0.16em] text-honey-300">
              {t.trust.eyebrow}
            </span>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t.trust.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {t.trust.items.map((item, idx) => {
              const Icon = trustIcons[idx] || Leaf;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-white/[0.06] backdrop-blur-sm border border-white/10 hover:bg-white/[0.09] hover:border-honey-400/30 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-honey-400/15 text-honey-300 border border-honey-400/25 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-white mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-brand-100/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Customer Reviews Section */}
      <section className="py-14 sm:py-20 bg-[#FAFAF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-honey-600">
              {t.reviews.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-brand-950 tracking-tight">
              {t.reviews.title}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#52665C]">{t.reviews.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="relative bg-white rounded-[22px] p-6 border border-[#E6EDE9] shadow-soft hover:shadow-card transition-all flex flex-col justify-between"
              >
                <Quote className="w-8 h-8 text-brand-100 absolute top-5 right-5 pointer-events-none" />

                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="flex items-center gap-0.5 text-honey-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-800 bg-brand-50 border border-brand-200/70 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-brand-600" />
                      {t.reviews.verified}
                    </span>
                  </div>

                  <p className="text-sm text-[#2E3F37] leading-relaxed mb-5">
                    “{lang === 'bn' ? review.commentBn : review.commentEn}”
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EFF4F1] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-brand-950">
                        {lang === 'bn' ? review.nameBn : review.nameEn}
                      </p>
                      <p className="text-xs text-[#64786E] font-medium">
                        {lang === 'bn' ? review.locationBn : review.locationEn}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="inline-block text-[11px] font-bold text-brand-800 bg-[#F3F7F5] border border-[#DCE8E1] px-2.5 py-1 rounded-lg">
                      {lang === 'bn' ? review.productBn : review.productEn}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Fresh Organic Green Footer */}
      <footer className="bg-gradient-to-b from-[#1F704A] to-[#185B3C] text-emerald-50 pt-14 pb-24 md:pb-10 border-t border-emerald-400/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-honey-300" />
                </div>
                <div>
                  <span className="block text-lg font-extrabold text-white tracking-tight">
                    Mujahid<span className="text-honey-300">Agro</span>
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-emerald-100/90 font-bold">
                    {t.tagline}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed max-w-sm">
                {t.footer.about}
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-honey-300">
                {t.footer.quickLinks}
              </h4>
              <ul className="space-y-2.5 text-sm font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('home')}
                    className="text-emerald-50/90 hover:text-white transition-colors"
                  >
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('shop')}
                    className="text-emerald-50/90 hover:text-white transition-colors"
                  >
                    {t.nav.shop}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrack}
                    className="text-emerald-50/90 hover:text-white transition-colors"
                  >
                    {t.nav.trackOrder}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-honey-300">
                {t.footer.contact}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-50/95">
                <li className="flex items-start gap-2.5">
                  <PhoneCall className="w-4 h-4 text-honey-300 shrink-0 mt-0.5" />
                  <a
                    href={`tel:${STORE_CONFIG.hotline.replace(/\s+/g, '')}`}
                    className="hover:text-honey-200 font-bold text-white"
                  >
                    {STORE_CONFIG.hotline}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-honey-300 shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${STORE_CONFIG.supportEmail}`}
                    className="hover:text-honey-200 transition-colors break-all"
                  >
                    {STORE_CONFIG.supportEmail}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-honey-300 shrink-0 mt-0.5" />
                  <span>{t.footer.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-honey-300 shrink-0 mt-0.5" />
                  <span>{t.footer.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar (Invisible 5-Tap Admin Trigger on Copyright) */}
          <div className="pt-6 flex items-center justify-center sm:justify-between text-xs text-emerald-100/85">
            <p onClick={handleSecretCopyrightTap} className="select-none cursor-default">
              © {new Date().getFullYear()} {STORE_CONFIG.brandName}. {t.footer.rights}
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Action Stack (Back to Top + WhatsApp) */}
      <div className="fixed right-4 bottom-20 md:bottom-6 z-30 flex flex-col items-end gap-3 pointer-events-none">
        <BackToTopButton lang={lang} />

        <div className="relative pointer-events-auto animate-wa-float">
          {/* Dual Soft Sonar Ripples */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/45 animate-wa-ripple"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/30 animate-wa-ripple-delay"
          />

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.whatsappTooltip}
            title={t.whatsappTooltip}
            className="relative overflow-hidden group flex items-center gap-2.5 bg-gradient-to-r from-[#25D366] to-[#1DB954] hover:from-[#20BD5A] hover:to-[#17A34A] text-white px-4 py-3 rounded-full shadow-[0_12px_28px_-4px_rgba(37,211,102,0.55)] ring-1 ring-white/25 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            {/* Hover Light-Sweep Shimmer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]"
            />

            <span className="relative flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 fill-current animate-wa-nudge group-hover:scale-110 transition-transform" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#D9F99D] ring-2 ring-[#25D366]"
              />
            </span>
            <span className="relative text-xs font-extrabold tracking-wide whitespace-nowrap">
              {lang === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}
            </span>
          </a>
        </div>
      </div>
    </>
  );
}
