import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, SearchX } from 'lucide-react';
import { translations } from './i18n/translations';
import {
  getProducts,
  fetchProductsFromCloud,
  saveProduct,
  toggleProductStock,
  toggleProductComingSoon,
  deleteProduct,
  getOrders,
  fetchOrdersFromCloud,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getSavedCart,
  saveCart,
  getSavedLang,
  saveLang,
} from './services/db';
import { sendOrderConfirmationEmail } from './services/email';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductQuickViewModal from './components/ProductQuickViewModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import TrustAndReviews from './components/TrustAndReviews';
import AdminDashboardModal from './components/AdminDashboardModal';

export default function App() {
  const [lang, setLang] = useState(() => getSavedLang());
  const [products, setProducts] = useState(() => getProducts());
  const [orders, setOrders] = useState(() => getOrders());
  const [cart, setCart] = useState(() => getSavedCart());

  // Storefront UI State
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout Modal State (supports either full cart or single direct-order item)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [directOrderItems, setDirectOrderItems] = useState(null);

  // Order Tracking & Admin Modals
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [trackInitialQuery, setTrackInitialQuery] = useState('');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeAdminPin, setActiveAdminPin] = useState('');
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudError, setCloudError] = useState('');

  // Subtle Toast Feedback
  const [toastMessage, setToastMessage] = useState('');

  const t = translations[lang] || translations.en;

  useEffect(() => {
    let mounted = true;
    fetchProductsFromCloud().then((cloudProducts) => {
      if (mounted && Array.isArray(cloudProducts) && cloudProducts.length > 0) {
        setProducts(cloudProducts);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    saveLang(lang);
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // Hidden Admin Access: URL hash (#admin / ?admin=1) + Keyboard shortcut (Ctrl+Shift+A)
  useEffect(() => {
    const checkUrlAdminTrigger = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === '#admin' || params.get('admin') === '1') {
        setIsAdminOpen(true);
      }
    };

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAdminOpen(true);
      }
    };

    checkUrlAdminTrigger();
    window.addEventListener('hashchange', checkUrlAdminTrigger);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkUrlAdminTrigger);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (
      window.location.hash.toLowerCase() === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1'
    ) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
  };

  // Filtered Products for Storefront Grid
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.nameEn.toLowerCase().includes(q) ||
        product.nameBn.toLowerCase().includes(q) ||
        product.descriptionEn.toLowerCase().includes(q) ||
        product.descriptionBn.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const featuredProduct = useMemo(
    () => products.find((p) => p.featured) || products[0] || null,
    [products]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // Cart Actions
  const handleAddToCart = (product, variation, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.variationId === variation.id
      );
      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          nameEn: product.nameEn,
          nameBn: product.nameBn,
          variationId: variation.id,
          variationLabel: variation.label,
          price: variation.price,
          quantity,
          image: product.image,
        },
      ];
    });
    const label = lang === 'bn' ? product.nameBn : product.nameEn;
    showToast(`${label} (${variation.label}) — ${t.shop.addedToast}`);
  };

  const handleDirectOrder = (product, variation, quantity = 1) => {
    setDirectOrderItems([
      {
        productId: product.id,
        nameEn: product.nameEn,
        nameBn: product.nameBn,
        variationId: variation.id,
        variationLabel: variation.label,
        price: variation.price,
        quantity,
        image: product.image,
      },
    ]);
    setIsCheckoutOpen(true);
  };

  const handleProceedCartCheckout = () => {
    setIsCartOpen(false);
    setDirectOrderItems(null);
    setIsCheckoutOpen(true);
  };

  const handleUpdateCartQty = (productId, variationId, newQty) => {
    if (newQty <= 0) {
      handleRemoveCartItem(productId, variationId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variationId === variationId
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId, variationId) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variationId === variationId))
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Checkout Submission
  const handlePlaceOrder = async (orderPayload) => {
    const { order, orders: updatedOrders } = await createOrder(orderPayload);
    setOrders(updatedOrders);

    // Clear shopping cart if checkout was initiated from the cart drawer
    if (!directOrderItems) {
      setCart([]);
    }

    // Dispatch order invoice email (EmailJS / Resend ready)
    await sendOrderConfirmationEmail(order);
    return order;
  };

  const handleOpenTrackWithId = (orderId = '') => {
    setTrackInitialQuery(orderId);
    setIsTrackOpen(true);
  };

  // Admin Live Cloud Sync & CRUD Actions
  const refreshCloudOrders = async (pinOverride) => {
    const pinToUse = pinOverride || activeAdminPin;
    if (!pinToUse) return;
    setIsRefreshingOrders(true);
    setCloudError('');
    try {
      const {
        orders: latestOrders,
        cloudConnected: isCloud,
        error: syncError,
      } = await fetchOrdersFromCloud(pinToUse);
      setOrders(latestOrders);
      setCloudConnected(isCloud);
      setCloudError(syncError || '');
    } catch (err) {
      setCloudConnected(false);
      setCloudError(err?.message || 'Unable to connect to cloud database.');
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  const handleAdminAuthenticated = (pin) => {
    setActiveAdminPin(pin);
    refreshCloudOrders(pin);
    fetchProductsFromCloud(true).then((freshProducts) => {
      if (Array.isArray(freshProducts) && freshProducts.length > 0) {
        setProducts(freshProducts);
      }
    });
  };

  const handleAdminUpdateOrderStatus = async (orderId, newStatus) => {
    const updated = await updateOrderStatus(orderId, newStatus, activeAdminPin);
    setOrders(updated);
  };

  const handleAdminDeleteOrder = async (orderId) => {
    const updated = await deleteOrder(orderId, activeAdminPin);
    setOrders(updated);
  };

  const handleAdminSaveProduct = async (productData) => {
    const updated = await saveProduct(productData, products, activeAdminPin);
    setProducts(updated);
  };

  const handleAdminToggleStock = async (productId) => {
    const updated = await toggleProductStock(productId, products, activeAdminPin);
    setProducts(updated);
  };

  const handleAdminToggleComingSoon = async (productId) => {
    const updated = await toggleProductComingSoon(productId, products, activeAdminPin);
    setProducts(updated);
  };

  const handleAdminDeleteProduct = async (productId) => {
    const updated = await deleteProduct(productId, products, activeAdminPin);
    setProducts(updated);
  };

  const checkoutItems = directOrderItems || cart;

  const categoryCounts = useMemo(
    () => ({
      all: products.length,
      'organic-food': products.filter((p) => p.category === 'organic-food').length,
      'home-essentials': products.filter((p) => p.category === 'home-essentials').length,
    }),
    [products]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900">
      {/* Header, Announcement Bar & Mobile Sticky Bottom Bar */}
      <Navbar
        t={t}
        lang={lang}
        onToggleLang={toggleLanguage}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        products={products}
        onSelectProduct={setQuickViewProduct}
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrack={() => handleOpenTrackWithId('')}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Flagship Showcase */}
        <Hero
          t={t}
          lang={lang}
          featuredProduct={featuredProduct}
          onAddToCart={handleAddToCart}
          onDirectOrder={handleDirectOrder}
          onQuickView={setQuickViewProduct}
        />

        {/* Shop / Catalog Section */}
        <section id="shop" className="scroll-mt-20 py-10 sm:py-14 max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-[#0F3460] to-[#0D7377] bg-clip-text text-transparent">
                {t.shop.eyebrow}
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t.shop.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-xl">{t.shop.subtitle}</p>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Product Categories"
              className="inline-flex p-1 rounded-xl bg-white border border-slate-200/90 shadow-xs self-start md:self-auto"
            >
              {['all', 'home-essentials', 'organic-food'].map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-[#0D2B52] via-[#11467A] to-[#0E666E] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                  >
                    <span>{t.shop.tabs[cat]}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                        isActive ? 'bg-white/20 text-amber-300' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Search Indicator */}
          {searchQuery.trim() && (
            <div className="mb-5 flex items-center justify-between px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm">
              <span className="text-slate-900 font-medium">
                {t.shop.searchResultFor}{' '}
                <strong className="font-extrabold">“{searchQuery.trim()}”</strong> (
                {filteredProducts.length})
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-bold text-[#0F4C75] hover:underline"
              >
                {t.shop.clearSearch}
              </button>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 py-14 px-4 text-center">
              <SearchX className="w-9 h-9 text-slate-400 mx-auto mb-2.5" />
              <p className="text-sm sm:text-base font-bold text-slate-800 mb-3.5">
                {t.shop.noProducts}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#0D2B52] to-[#0E666E] text-white text-xs font-bold"
              >
                {t.shop.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  t={t}
                  lang={lang}
                  onAddToCart={handleAddToCart}
                  onDirectOrder={handleDirectOrder}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* Trust Badges, Reviews, Footer & Floating WhatsApp */}
        <TrustAndReviews
          t={t}
          lang={lang}
          onOpenTrack={() => handleOpenTrackWithId('')}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />
      </main>

      {/* Modals & Drawers */}
      <ProductQuickViewModal
        product={quickViewProduct}
        t={t}
        lang={lang}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onDirectOrder={handleDirectOrder}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        t={t}
        lang={lang}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedCheckout={handleProceedCartCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={checkoutItems}
        t={t}
        lang={lang}
        onClose={() => {
          setIsCheckoutOpen(false);
          setDirectOrderItems(null);
        }}
        onSubmitOrder={handlePlaceOrder}
        onTrackOrder={handleOpenTrackWithId}
      />

      <OrderTrackingModal
        isOpen={isTrackOpen}
        initialQuery={trackInitialQuery}
        t={t}
        lang={lang}
        onClose={() => setIsTrackOpen(false)}
      />

      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
        t={t}
        lang={lang}
        products={products}
        orders={orders}
        isRefreshingOrders={isRefreshingOrders}
        cloudConnected={cloudConnected}
        cloudError={cloudError}
        onAdminAuthenticated={handleAdminAuthenticated}
        onRefreshOrders={() => refreshCloudOrders()}
        onUpdateOrderStatus={handleAdminUpdateOrderStatus}
        onDeleteOrder={handleAdminDeleteOrder}
        onSaveProduct={handleAdminSaveProduct}
        onToggleProductStock={handleAdminToggleStock}
        onToggleComingSoon={handleAdminToggleComingSoon}
        onDeleteProduct={handleAdminDeleteProduct}
      />

      {/* Live Toast Feedback */}
      {toastMessage && !isCartOpen && !isCheckoutOpen && (
        <div className="fixed top-20 right-4 z-50 animate-fade-in-scale pointer-events-none">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-950 text-white text-xs sm:text-sm font-bold shadow-float border border-brand-800">
            <CheckCircle2 className="w-4 h-4 text-honey-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
