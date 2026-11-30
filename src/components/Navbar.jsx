import React from 'react';
import {
  Search,
  ShoppingBag,
  PackageSearch,
  PhoneCall,
  Home,
  Store,
  MessageCircle,
  X,
  Leaf,
  Globe,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/initialData';

export default function Navbar({
  t,
  lang,
  onToggleLang,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenTrack,
}) {
  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, আমি মুজাহিদ এগ্রো থেকে পণ্য অর্ডার করতে চাই।'
      : 'Hello MujahidAgro, I would like to inquire about your products.'
  )}`;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Sleek Top Announcement Bar (Fresh Organic Green) */}
      <div className="bg-gradient-to-r from-[#1F724B] via-[#278558] to-[#1E6E48] text-white text-[11px] sm:text-xs py-2 px-3 border-b border-emerald-400/20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
          <p className="font-semibold tracking-wide flex items-start sm:items-center gap-2 min-w-0 flex-1 leading-snug">
            <span className="relative flex h-2 w-2 shrink-0 mt-1 sm:mt-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-honey-300 opacity-80" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-honey-300" />
            </span>
            <span className="text-white">{t.announcement}</span>
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${STORE_CONFIG.hotline.replace(/\s+/g, '')}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-50 hover:text-honey-200 transition-colors font-semibold whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 text-honey-300" />
              <span>
                {t.hotlineLabel}: {STORE_CONFIG.hotline}
              </span>
            </a>
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle Language"
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap"
            >
              <Globe className="w-3 h-3 text-honey-300" />
              <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Frosted White Flagship Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-brand-900/[0.07] shadow-soft">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[68px] gap-3">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="flex items-center gap-2.5 shrink-0 text-left group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-800 to-brand-950 flex items-center justify-center shadow-sm ring-1 ring-brand-900/10 group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5 text-honey-400" />
              </div>
              <div className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight text-brand-950">
                  Mujahid<span className="text-brand-600">Agro</span>
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-honey-600">
                  {t.tagline}
                </span>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 text-[13px] font-bold text-[#3D4F46]">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="px-3.5 py-2 rounded-full hover:bg-brand-50 hover:text-brand-900 transition-colors"
              >
                {t.nav.home}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('shop')}
                className="px-3.5 py-2 rounded-full hover:bg-brand-50 hover:text-brand-900 transition-colors"
              >
                {t.nav.shop}
              </button>
              <button
                type="button"
                onClick={onOpenCart}
                className="px-3.5 py-2 rounded-full hover:bg-brand-50 hover:text-brand-900 transition-colors"
              >
                {t.nav.cart}
              </button>
              <button
                type="button"
                onClick={onOpenTrack}
                className="px-3.5 py-2 rounded-full hover:bg-brand-50 hover:text-brand-900 transition-colors"
              >
                {t.nav.track}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-full text-brand-700 hover:bg-brand-50 transition-colors inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>{t.nav.whatsapp}</span>
              </a>
            </nav>

            {/* Search Input (Desktop & Tablet) */}
            <div className="hidden md:flex flex-1 max-w-xs lg:max-w-[280px] relative">
              <Search className="w-4 h-4 text-[#6B7F75] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-10 pr-8 py-2.5 text-xs sm:text-sm bg-[#F3F5F2] hover:bg-[#ECEFEA] focus:bg-white border border-transparent focus:border-brand-300 focus:ring-4 focus:ring-brand-100/70 rounded-full outline-none transition-all placeholder:text-[#788C82]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7F75] hover:text-brand-950 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenTrack}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-bold text-brand-900 bg-brand-50 hover:bg-brand-100 border border-brand-200/70 transition-colors"
              >
                <PackageSearch className="w-4 h-4 text-brand-700" />
                <span>{t.nav.trackOrder}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open Cart"
                className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-900 hover:bg-brand-950 text-white text-xs font-bold shadow-sm transition-all active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-honey-300" />
                <span className="hidden sm:inline">{t.nav.cart}</span>
                {cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-extrabold bg-honey-400 text-brand-950 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Input */}
          <div className="md:hidden pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7F75] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-[#F3F5F2] border border-brand-900/[0.06] focus:bg-white focus:border-brand-400 focus:ring-2 focus:ring-brand-100 rounded-full outline-none transition-all placeholder:text-[#788C82]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7F75] hover:text-brand-950 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sticky Bottom Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-brand-900/10 shadow-[0_-6px_24px_rgba(15,53,38,0.08)]"
      >
        <div className="grid grid-cols-5 h-16 px-1">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex flex-col items-center justify-center gap-0.5 text-[#53685E] hover:text-brand-900"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t.nav.home}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('shop')}
            className="flex flex-col items-center justify-center gap-0.5 text-[#53685E] hover:text-brand-900"
          >
            <Store className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t.nav.shop}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex flex-col items-center justify-center gap-0.5 text-brand-900"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-extrabold bg-honey-500 text-white rounded-full ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-extrabold">{t.nav.cart}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTrack}
            className="flex flex-col items-center justify-center gap-0.5 text-[#53685E] hover:text-brand-900"
          >
            <PackageSearch className="w-5 h-5" />
            <span className="text-[10px] font-bold">{t.nav.track}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 text-brand-700 hover:text-brand-900"
          >
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
            <span className="text-[10px] font-bold">{t.nav.whatsapp}</span>
          </a>
        </div>
      </nav>
    </>
  );
}
