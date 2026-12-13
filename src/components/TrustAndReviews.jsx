import React, { useRef } from 'react';
import {
  Leaf,
  Banknote,
  Truck,
  RefreshCcw,
  Star,
  Check,
  PhoneCall,
  Mail,
  MapPin,
  Clock,
} from 'lucide-react';
import { CUSTOMER_REVIEWS, STORE_CONFIG } from '../data/initialData';
import BackToTopButton from './BackToTopButton';
import WhatsAppIcon from './WhatsAppIcon';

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
      ? 'আসসালামু আলাইকুম, আমি ইঁদুরের ম্যাজিক খাঁচা অর্ডার করতে চাই। (ছোট খাঁচা ৳৪০০ / বড় খাঁচা ৳৫০০)'
      : 'Assalamu Alaikum, I would like to order the Rat Magic Cage (Small ৳400 / Large ৳500).'
  )}`;

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Midnight-Sapphire to Ocean-Teal Gradient Service Promise Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-[#081A33] via-[#0E325D] to-[#0C5760] text-white">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="max-w-xl mb-8">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {t.trust.eyebrow}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {t.trust.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.trust.items.map((item, idx) => {
              const Icon = trustIcons[idx] || Leaf;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-xl bg-white/[0.07] border border-white/12 hover:bg-white/[0.11] transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-amber-400/15 border border-amber-300/25 text-amber-300 flex items-center justify-center mb-3.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm sm:text-[15px] font-extrabold text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-sky-100/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authentic Customer Feedback Section */}
      <section className="py-10 sm:py-14 bg-[#F4F7FB]">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                {t.reviews.eyebrow}
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.reviews.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">{t.reviews.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0E5470] bg-sky-50 border border-sky-200/70 px-2 py-0.5 rounded-md">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                      {t.reviews.verified}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed mb-4">
                    “{lang === 'bn' ? review.commentBn : review.commentEn}”
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      {lang === 'bn' ? review.nameBn : review.nameEn}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {lang === 'bn' ? review.locationBn : review.locationEn}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-[#0F3D6E] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                    {lang === 'bn' ? review.productBn : review.productEn}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Deep Midnight Navy Gradient Footer */}
      <footer className="bg-gradient-to-b from-[#081A33] to-[#051021] text-slate-200 pt-12 pb-24 md:pb-10 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-9 border-b border-white/10">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#103A6B] to-[#0D6E72] border border-white/15 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <span className="block text-base font-extrabold text-white tracking-tight">
                    Mujahid<span className="text-amber-400">Agro</span>
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-sky-200/75 font-semibold">
                    {t.tagline}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300/85 leading-relaxed max-w-sm">
                {t.footer.about}
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                {t.footer.quickLinks}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('home')}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {t.nav.home}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('shop')}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {t.nav.shop}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrack}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {t.nav.trackOrder}
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-4 space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                {t.footer.contact}
              </h4>
              <ul className="space-y-2 text-xs sm:text-[13px] text-slate-300">
                <li className="flex items-start gap-2.5">
                  <PhoneCall className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <a
                    href={`tel:${STORE_CONFIG.hotline.replace(/\s+/g, '')}`}
                    className="hover:text-amber-300 font-bold text-white"
                  >
                    {STORE_CONFIG.hotline}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${STORE_CONFIG.supportEmail}`}
                    className="hover:text-amber-300 transition-colors break-all"
                  >
                    {STORE_CONFIG.supportEmail}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{t.footer.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{t.footer.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar (Invisible 5-Tap Admin Trigger on Copyright) */}
          <div className="pt-5 flex items-center justify-center sm:justify-between text-xs text-slate-400">
            <p onClick={handleSecretCopyrightTap} className="select-none cursor-default">
              © {new Date().getFullYear()} {STORE_CONFIG.brandName}. {t.footer.rights}
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right Action Stack (Circular Scroll-Fill Back to Top + Animated WhatsApp) */}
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
              <WhatsAppIcon className="w-5 h-5 animate-wa-nudge group-hover:scale-110 transition-transform" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#D9F99D] ring-2 ring-[#25D366]"
              />
            </span>
            <span className="relative text-xs font-extrabold tracking-wide whitespace-nowrap">
              WhatsApp
            </span>
          </a>
        </div>
      </div>
    </>
  );
}
