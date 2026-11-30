import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  t,
  lang,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedCheckout,
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden"
        aria-label="Shopping Cart"
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-900 text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-stone-900 leading-tight">
                {t.cart.title}
              </h2>
              <p className="text-xs text-stone-500 font-medium">
                {totalItems} {t.cart.itemsCount}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
              >
                {t.cart.clearCart}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Cart"
              className="w-8 h-8 rounded-full hover:bg-stone-200/70 text-stone-600 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-1">{t.cart.emptyTitle}</h3>
              <p className="text-xs sm:text-sm text-stone-500 mb-6 max-w-xs">
                {t.cart.emptySubtitle}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-brand-900 hover:bg-brand-800 text-white text-sm font-bold transition-colors"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const key = `${item.productId}__${item.variationId}`;
              return (
                <div
                  key={key}
                  className="flex gap-3.5 p-3 rounded-2xl border border-stone-200/90 bg-stone-50/40 hover:bg-white transition-colors"
                >
                  <img
                    src={item.image}
                    alt={lang === 'bn' ? item.nameBn : item.nameEn}
                    className="w-20 h-20 rounded-xl object-cover bg-stone-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-stone-900 line-clamp-1">
                          {lang === 'bn' ? item.nameBn : item.nameEn}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.variationId)}
                          aria-label={t.cart.remove}
                          className="text-stone-400 hover:text-rose-600 p-0.5 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-brand-50 text-brand-800 text-[11px] font-semibold">
                        {item.variationLabel}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-stone-200 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.productId, item.variationId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 text-stone-600 hover:text-brand-900"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.productId, item.variationId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-1.5 text-stone-600 hover:text-brand-900"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-extrabold text-brand-900">
                          ৳{item.price * item.quantity}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-stone-400">৳{item.price} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="px-5 py-4 border-t border-stone-200 bg-stone-50/90 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-stone-600">{t.cart.subtotal}</span>
              <span className="text-xl font-extrabold text-brand-950 shrink-0 tabular-nums">
                ৳{subtotal}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">{t.cart.deliveryNote}</p>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm shadow-sm transition-all active:scale-[0.99]"
            >
              <span>{t.cart.checkoutBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
