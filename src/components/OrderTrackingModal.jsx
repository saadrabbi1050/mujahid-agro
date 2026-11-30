import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Package,
  CheckCircle2,
  Truck,
  Clock,
  MapPin,
  CreditCard,
  PackageX,
} from 'lucide-react';
import { findOrdersByQueryAsync } from '../services/db';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderTrackingModal({ isOpen, initialQuery, t, lang, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const runSearch = async (searchTerm) => {
    const trimmed = String(searchTerm || '').trim();
    if (!trimmed) return;
    setIsLoading(true);
    try {
      const matched = await findOrdersByQueryAsync(trimmed);
      setResults(matched);
      setHasSearched(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (initialQuery) {
        setQuery(initialQuery);
        runSearch(initialQuery);
      } else {
        setQuery('');
        setResults([]);
        setHasSearched(false);
        setIsLoading(false);
      }
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const getStepIcon = (step) => {
    switch (step) {
      case 'Pending':
        return Clock;
      case 'Confirmed':
        return Package;
      case 'Shipped':
        return Truck;
      case 'Delivered':
        return CheckCircle2;
      default:
        return Clock;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.tracking.title}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in-scale relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">{t.tracking.title}</h2>
            <p className="text-xs text-stone-500 mt-0.5">{t.tracking.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking modal"
            className="w-8 h-8 rounded-full hover:bg-stone-200/70 text-stone-600 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.tracking.inputPlaceholder}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm shadow-sm transition-colors shrink-0 disabled:opacity-60"
            >
              {isLoading ? (lang === 'bn' ? 'খোঁজা হচ্ছে...' : 'Searching...') : t.tracking.searchBtn}
            </button>
          </form>

          {/* Results */}
          {hasSearched && results.length === 0 && (
            <div className="text-center py-10 px-4 rounded-2xl bg-stone-50 border border-stone-200">
              <PackageX className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-900">{t.tracking.notFoundTitle}</h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-md mx-auto">
                {t.tracking.notFoundDesc}
              </p>
            </div>
          )}

          {results.map((order) => {
            const currentIdx = Math.max(0, STATUS_STEPS.indexOf(order.status));
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-stone-200 overflow-hidden bg-white shadow-xs"
              >
                {/* Order Top Banner */}
                <div className="px-4 py-3.5 bg-brand-950 text-white flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-base font-extrabold text-honey-300">{order.id}</span>
                    <span className="ml-2 text-xs text-brand-200">
                      • {t.tracking.orderDate} {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-honey-400 text-brand-950 text-xs font-extrabold">
                    {t.tracking.statuses[order.status] || order.status}
                  </span>
                </div>

                {/* Progress Stepper */}
                <div className="p-4 sm:p-5 space-y-5">
                  <div className="grid grid-cols-4 gap-2 relative">
                    {STATUS_STEPS.map((step, idx) => {
                      const Icon = getStepIcon(step);
                      const isCompleted = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div key={step} className="flex flex-col items-center text-center">
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                              isCompleted
                                ? 'bg-brand-800 border-brand-800 text-white'
                                : 'bg-stone-50 border-stone-200 text-stone-400'
                            } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
                          >
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <span
                            className={`mt-1.5 text-[11px] sm:text-xs font-bold ${
                              isCompleted ? 'text-brand-950' : 'text-stone-400'
                            }`}
                          >
                            {t.tracking.statuses[step]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs sm:text-sm text-center font-medium text-brand-900 bg-brand-50 py-2.5 px-3 rounded-xl border border-brand-100">
                    {t.tracking.statusDescriptions[order.status]}
                  </p>

                  {/* Customer & Items Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 space-y-1">
                      <span className="inline-flex items-center gap-1 font-bold text-stone-500 uppercase tracking-wider text-[10px]">
                        <MapPin className="w-3.5 h-3.5 text-brand-700" />
                        {t.tracking.shippingTo}
                      </span>
                      <p className="font-bold text-stone-900">{order.customer.fullName}</p>
                      <p className="text-stone-600">{order.customer.phone}</p>
                      <p className="text-stone-600">{order.customer.address}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 space-y-1">
                      <span className="inline-flex items-center gap-1 font-bold text-stone-500 uppercase tracking-wider text-[10px]">
                        <CreditCard className="w-3.5 h-3.5 text-brand-700" />
                        {t.tracking.paymentInfo}
                      </span>
                      <p className="font-bold text-stone-900">
                        {order.paymentMethod === 'BKASH'
                          ? `bKash Manual (${order.bkashDetails?.trxId || ''})`
                          : t.checkout.cod}
                      </p>
                      <p className="text-stone-600">
                        {t.checkout.subtotal}: ৳{order.subtotal} + {t.checkout.deliveryCharge}: ৳
                        {order.deliveryFee}
                      </p>
                      <p className="text-sm font-extrabold text-brand-900 pt-0.5">
                        {t.checkout.grandTotal}: ৳{order.grandTotal}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="border-t border-stone-100 pt-3">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                      {t.tracking.itemsOrdered}
                    </h4>
                    <div className="space-y-1.5 text-xs sm:text-sm">
                      {order.items.map((item) => (
                        <div
                          key={`${item.productId}-${item.variationId}`}
                          className="flex items-center justify-between text-stone-700"
                        >
                          <span>
                            {lang === 'bn' ? item.nameBn : item.nameEn} ({item.variationLabel}) ×{' '}
                            {item.quantity}
                          </span>
                          <span className="font-bold text-stone-900">
                            ৳{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
