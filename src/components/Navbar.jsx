import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  PackageSearch,
  PhoneCall,
  Home,
  Store,
  X,
  Leaf,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/initialData';
import WhatsAppIcon from './WhatsAppIcon';

export default function Navbar({
  t,
  lang,
  onToggleLang,
  searchQuery,
  onSearchChange,
  products = [],
  onSelectProduct,
  cartCount,
  onOpenCart,
  onOpenTrack,
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      const inDesktop = desktopSearchRef.current?.contains(e.target);
      const inMobile = mobileSearchRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.nameEn?.toLowerCase().includes(q) ||
        p.nameBn?.toLowerCase().includes(q) ||
        p.descriptionEn?.toLowerCase().includes(q) ||
        p.descriptionBn?.toLowerCase().includes(q) ||
        p.variations?.some(
          (v) =>
            v.label?.toLowerCase().includes(q) ||
            v.labelBn?.toLowerCase().includes(q) ||
            v.labelEn?.toLowerCase().includes(q)
        )
    );
  }, [products, searchQuery]);

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, আমি ইঁদুরের ম্যাজিক খাঁচা অর্ডার করতে চাই। (ছোট খাঁচা ৳৪০০ / বড় খাঁচা ৳৫০০)'
      : 'Assalamu Alaikum, I would like to order the Rat Magic Cage (Small ৳400 / Large ৳500).'
  )}`;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchInput = (val) => {
    onSearchChange(val);
    setIsSearchOpen(val.trim().length > 0);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
    } else if (e.key === 'Enter' && searchQuery.trim()) {
      e.preventDefault();
      setIsSearchOpen(false);
      scrollToSection('shop');
    }
  };

  const handlePickProduct = (product) => {
    setIsSearchOpen(false);
    onSelectProduct?.(product);
  };

  const renderSearchDropdown = () => {
    if (!isSearchOpen || !searchQuery.trim()) return null;

    return (
      <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-xl border border-slate-200 shadow-[0_18px_40px_-10px_rgba(11,31,58,0.22)] overflow-hidden">
        <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px]">
          <span className="font-bold text-slate-600">
            {lang === 'bn'
              ? `ফলাফল (${searchMatches.length}টি)`
              : `Results (${searchMatches.length})`}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              scrollToSection('shop');
            }}
            className="inline-flex items-center gap-1 font-bold text-[#0F4C81] hover:underline"
          >
            <span>{lang === 'bn' ? 'শপে দেখুন' : 'View in shop'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {searchMatches.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs font-bold text-slate-700">{t.shop.noProducts}</p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setIsSearchOpen(false);
              }}
              className="mt-2 text-[11px] font-bold text-[#0F4C81] hover:underline"
            >
              {t.shop.clearSearch}
            </button>
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {searchMatches.map((product) => {
              const firstVar = product.variations?.[0];
              const lastVar = product.variations?.[product.variations.length - 1];
              const priceText =
                firstVar && lastVar && firstVar.price !== lastVar.price
                  ? `৳${Math.min(firstVar.price, lastVar.price)} – ৳${Math.max(firstVar.price, lastVar.price)}`
                  : firstVar
                    ? `৳${firstVar.price}`
                    : '';

              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handlePickProduct(product)}
                  className="w-full p-2.5 flex items-center gap-3 text-left hover:bg-sky-50/70 transition-colors"
                >
                  <img
                    src={product.image}
                    alt={lang === 'bn' ? product.nameBn : product.nameEn}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100 border border-slate-200/80 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-[13px] font-extrabold text-slate-900 truncate">
                      {lang === 'bn' ? product.nameBn : product.nameEn}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {lang === 'bn' ? product.nameEn : product.nameBn}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0D3B66] tabular-nums">
                        {priceText}
                      </span>
                      {product.comingSoon ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                          <Clock className="w-2.5 h-2.5" />
                          {t.shop.comingSoon}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-[#0E666E] bg-teal-50 px-1.5 py-0.5 rounded">
                          {t.shop.inStock}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white text-[10px] font-extrabold">
                    {product.comingSoon
                      ? lang === 'bn'
                        ? 'দেখুন'
                        : 'View'
                      : lang === 'bn'
                        ? 'অর্ডার'
                        : 'Order'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Midnight Navy -> Ocean Teal Gradient Top Utility Bar */}
      <div className="bg-gradient-to-r from-[#091D36] via-[#0F3A68] to-[#0C606A] text-slate-100 text-[11px] sm:text-xs py-2 px-3 border-b border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Desktop / Tablet: Clean full static line */}
          <p className="hidden sm:block font-medium tracking-normal truncate">{t.announcement}</p>

          {/* Mobile: Smooth Seamless Right-to-Left Marquee */}
          <div className="sm:hidden flex-1 min-w-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="animate-announcement-marquee">
              <span className="font-medium tracking-normal whitespace-nowrap pr-10">
                {t.announcement}
              </span>
              <span
                aria-hidden="true"
                className="font-medium tracking-normal whitespace-nowrap pr-10"
              >
                {t.announcement}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <a
              href={`tel:${STORE_CONFIG.hotline.replace(/\s+/g, '')}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-slate-100 hover:text-amber-300 transition-colors font-semibold whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {t.hotlineLabel}: {STORE_CONFIG.hotline}
              </span>
            </a>

            <span className="hidden sm:inline-block h-3 w-px bg-white/20" />

            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Toggle Language"
              className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-white/12 hover:bg-white/20 border border-white/20 text-white text-[11px] font-semibold transition-colors whitespace-nowrap"
            >
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Crisp Frosted Ice-White Header */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-6px_rgba(11,31,58,0.07)]">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Brand Wordmark */}
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="flex items-center gap-2.5 shrink-0 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0D2B52] via-[#11467A] to-[#0D6E72] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Leaf className="w-4 h-4 text-amber-300" />
              </div>
              <div className="leading-tight">
                <span className="block text-[17px] sm:text-lg font-extrabold tracking-tight text-slate-900">
                  Mujahid
                  <span className="bg-gradient-to-r from-[#0F4C81] to-[#0D7377] bg-clip-text text-transparent">
                    Agro
                  </span>
                </span>
                <span className="block text-[10px] font-bold tracking-wider uppercase text-amber-600">
                  {t.tagline}
                </span>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 text-[13px] font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {t.nav.home}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('shop')}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {t.nav.shop}
              </button>
              <button
                type="button"
                onClick={onOpenTrack}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {t.nav.trackOrder}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg text-[#0D5C63] hover:bg-teal-50/70 transition-colors inline-flex items-center gap-1.5"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </nav>

            {/* Search Input (Desktop & Tablet) with Instant Results Dropdown */}
            <div
              ref={desktopSearchRef}
              className="hidden md:flex flex-1 max-w-[260px] lg:max-w-[300px] relative"
            >
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  if (searchQuery.trim()) setIsSearchOpen(true);
                }}
                onChange={(e) => handleSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-[13px] bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-slate-200/80 focus:border-[#0F4C81] focus:ring-2 focus:ring-sky-100 rounded-lg outline-none transition-all placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    setIsSearchOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              {renderSearchDropdown()}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenTrack}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <PackageSearch className="w-3.5 h-3.5 text-[#0F4C81]" />
                <span>{t.nav.trackOrder}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open Cart"
                className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#0D2B52] via-[#11467A] to-[#0D6E72] hover:from-[#09203E] hover:to-[#0A575A] text-white text-xs font-bold shadow-xs transition-all active:scale-[0.98]"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span className="hidden sm:inline">{t.nav.cart}</span>
                {cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[19px] h-[19px] px-1 text-[11px] font-extrabold bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white rounded-md shadow-2xs">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Input with Instant Results Dropdown */}
          <div ref={mobileSearchRef} className="md:hidden pb-2.5 relative">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  if (searchQuery.trim()) setIsSearchOpen(true);
                }}
                onChange={(e) => handleSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.nav.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 text-[13px] bg-slate-100/80 border border-slate-200 focus:bg-white focus:border-[#0F4C81] rounded-lg outline-none transition-colors placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    setIsSearchOpen(false);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {renderSearchDropdown()}
          </div>
        </div>
      </header>

      {/* Mobile Sticky Bottom Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(11,31,58,0.06)]"
      >
        <div className="grid grid-cols-5 h-15 py-1.5 px-1">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#0F3460]"
          >
            <Home className="w-4 h-4" />
            <span className="text-[10px] font-semibold">{t.nav.home}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('shop')}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#0F3460]"
          >
            <Store className="w-4 h-4" />
            <span className="text-[10px] font-semibold">{t.nav.shop}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex flex-col items-center justify-center gap-0.5 text-[#0F4C81]"
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 flex items-center justify-center text-[9px] font-extrabold bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white rounded-full ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold">{t.nav.cart}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTrack}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#0F3460]"
          >
            <PackageSearch className="w-4 h-4" />
            <span className="text-[10px] font-semibold">{t.nav.track}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-0.5 text-[#0D6E72]"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            <span className="text-[10px] font-semibold">WhatsApp</span>
          </a>
        </div>
      </nav>
    </>
  );
}
