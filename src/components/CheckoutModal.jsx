import React, { useState, useEffect } from 'react';
import {
  X,
  Truck,
  Banknote,
  Smartphone,
  CheckCircle2,
  Copy,
  Check,
  PackageSearch,
  Mail,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/initialData';

export default function CheckoutModal({
  isOpen,
  items,
  t,
  lang,
  onClose,
  onSubmitOrder,
  onTrackOrder,
}) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('insideDhaka');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [bkashSender, setBkashSender] = useState('');
  const [bkashTrxId, setBkashTrxId] = useState('');
  const [error, setError] = useState('');
  const [serverErrorFallback, setServerErrorFallback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  const resetFormFields = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setDeliveryArea('insideDhaka');
    setAddress('');
    setPaymentMethod('COD');
    setBkashSender('');
    setBkashTrxId('');
    setError('');
    setServerErrorFallback(false);
  };

  useEffect(() => {
    if (isOpen) {
      resetFormFields();
      setConfirmedOrder(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee =
    deliveryArea === 'insideDhaka'
      ? STORE_CONFIG.deliveryFees.insideDhaka
      : STORE_CONFIG.deliveryFees.outsideDhaka;
  const grandTotal = subtotal + deliveryFee;

  const handleCopyId = () => {
    if (!confirmedOrder?.id) return;
    navigator.clipboard?.writeText(confirmedOrder.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/[\s-]/g, '');
    const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError(t.checkout.validation.nameRequired);
      return;
    }
    if (!bdPhoneRegex.test(cleanPhone)) {
      setError(t.checkout.validation.phoneInvalid);
      return;
    }
    if (email.trim() && !emailRegex.test(email.trim())) {
      setError(t.checkout.validation.emailInvalid);
      return;
    }
    if (!address.trim() || address.trim().length < 6) {
      setError(t.checkout.validation.addressRequired);
      return;
    }
    if (paymentMethod === 'BKASH' && (!bkashSender.trim() || !bkashTrxId.trim())) {
      setError(t.checkout.validation.bkashRequired);
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        customer: {
          fullName: fullName.trim(),
          phone: cleanPhone,
          email: email.trim(),
          address: address.trim(),
        },
        deliveryArea,
        deliveryFee,
        paymentMethod,
        bkashDetails:
          paymentMethod === 'BKASH'
            ? { senderNumber: bkashSender.trim(), trxId: bkashTrxId.trim().toUpperCase() }
            : null,
        items,
        subtotal,
        grandTotal,
      };

      const created = await onSubmitOrder(orderPayload);
      resetFormFields();
      setConfirmedOrder(created);
    } catch (err) {
      console.error(err);
      setServerErrorFallback(true);
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা নিচের বাটনে ক্লিক করে সরাসরি হোয়াটসঅ্যাপে অর্ডারটি পাঠান।'
          : 'Temporary connection issue while saving your order. Please try again or send your order directly via WhatsApp below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildWhatsAppFallbackUrl = () => {
    const itemLines = items
      .map(
        (item) =>
          `- ${item.nameBn || item.nameEn} (${item.variationLabel}) x${item.quantity} = ৳${
            item.price * item.quantity
          }`
      )
      .join('\n');
    const msg = [
      'নতুন অর্ডার (MujahidAgro):',
      `নাম: ${fullName.trim()}`,
      `ফোন: ${phone.trim()}`,
      `ঠিকানা: ${address.trim()}`,
      `এলাকা: ${deliveryArea === 'insideDhaka' ? 'ঢাকার ভিতরে (৳৭০)' : 'ঢাকার বাইরে (৳১৩০)'}`,
      `পেমেন্ট: ${paymentMethod === 'BKASH' ? `bKash (${bkashSender} / ${bkashTrxId})` : 'Cash on Delivery'}`,
      'পণ্য:',
      itemLines,
      `মোট: ৳${grandTotal}`,
    ].join('\n');
    return `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/65 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.checkout.title}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in-scale relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[93vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
          <div>
            <h2 className="text-lg font-extrabold text-stone-900">
              {confirmedOrder ? t.checkout.confirmation.badge : t.checkout.title}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-stone-500 mt-0.5">{t.checkout.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-full hover:bg-stone-200/70 text-stone-600 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {confirmedOrder ? (
            /* Premium Order Confirmation Screen */
            <div className="text-center py-2 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center ring-8 ring-emerald-50">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900">
                  {t.checkout.confirmation.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-1.5 max-w-md mx-auto">
                  {t.checkout.confirmation.subtitle}
                </p>
              </div>

              {/* Order ID Box */}
              <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-brand-50 border border-brand-200">
                <div className="text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-brand-700">
                    {t.checkout.confirmation.orderIdLabel}
                  </span>
                  <span className="text-xl font-extrabold text-brand-950 tracking-tight">
                    {confirmedOrder.id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-brand-100 border border-brand-200 text-xs font-bold text-brand-900 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.checkout.confirmation.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.checkout.confirmation.copyId}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Invoice Email Dispatch Notice */}
              {confirmedOrder.customer.email && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-medium">
                  <Mail className="w-4 h-4 text-brand-700 shrink-0" />
                  <span>
                    {t.checkout.confirmation.invoiceSent}{' '}
                    <strong className="text-stone-900">{confirmedOrder.customer.email}</strong>
                  </span>
                </div>
              )}

              {/* Confirmation Summary Card */}
              <div className="text-left bg-stone-50 rounded-2xl border border-stone-200 p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {t.checkout.confirmation.summaryTitle}
                </h4>
                <div className="divide-y divide-stone-200/80 text-xs sm:text-sm">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variationId}`}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-stone-700 font-medium">
                        {lang === 'bn' ? item.nameBn : item.nameEn} ({item.variationLabel}) ×{' '}
                        {item.quantity}
                      </span>
                      <span className="font-bold text-stone-900">
                        ৳{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-stone-200 space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>{t.checkout.deliveryCharge}</span>
                    <span>৳{confirmedOrder.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-brand-950 pt-1">
                    <span>{t.checkout.grandTotal}</span>
                    <span>৳{confirmedOrder.grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.id;
                    onClose();
                    onTrackOrder(id);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm transition-colors"
                >
                  <PackageSearch className="w-4 h-4" />
                  <span>{t.checkout.confirmation.trackThisOrder}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-sm transition-colors"
                >
                  {t.checkout.confirmation.continueShopping}
                </button>
              </div>
            </div>
          ) : (
            /* Guest Checkout Form */
            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
              {/* Order Summary Preview */}
              <div className="rounded-2xl bg-stone-50 border border-stone-200/90 p-3.5 sm:p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
                  {t.checkout.orderSummary} ({items.reduce((s, i) => s + i.quantity, 0)})
                </h3>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variationId}`}
                      className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.nameEn}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 bg-stone-200"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-stone-900 truncate">
                            {lang === 'bn' ? item.nameBn : item.nameEn}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {item.variationLabel} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-stone-900 shrink-0">
                        ৳{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Error Banner */}
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  {serverErrorFallback && (
                    <a
                      href={buildWhatsAppFallbackUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white font-bold text-xs sm:text-sm transition-colors"
                    >
                      <span>
                        {lang === 'bn'
                          ? 'হোয়াটসঅ্যাপে ১ ক্লিকে অর্ডার পাঠান'
                          : 'Send Order via WhatsApp (1 Tap)'}
                      </span>
                    </a>
                  )}
                </div>
              )}

              {/* Customer Details Grid */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  {t.checkout.customerInfo}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      {t.checkout.fullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.checkout.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      {t.checkout.phone} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.checkout.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t.checkout.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.checkout.emailPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none transition-all"
                  />
                </div>

                {/* Delivery Area Toggle */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    {t.checkout.deliveryArea} *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDeliveryArea('insideDhaka')}
                      className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                        deliveryArea === 'insideDhaka'
                          ? 'border-brand-800 bg-brand-50/70 text-brand-950'
                          : 'border-stone-200 hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-brand-700 shrink-0" />
                        <span className="text-xs sm:text-sm font-bold">
                          {t.checkout.insideDhaka}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-brand-900">
                        {t.checkout.insideDhakaFee}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryArea('outsideDhaka')}
                      className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                        deliveryArea === 'outsideDhaka'
                          ? 'border-brand-800 bg-brand-50/70 text-brand-950'
                          : 'border-stone-200 hover:border-stone-300 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-honey-600 shrink-0" />
                        <span className="text-xs sm:text-sm font-bold">
                          {t.checkout.outsideDhaka}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-brand-900">
                        {t.checkout.outsideDhakaFee}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Full Address */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t.checkout.fullAddress} *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.checkout.fullAddressPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none transition-all resize-none"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    {t.checkout.paymentMethod} *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === 'COD'
                          ? 'border-brand-800 bg-brand-50/70'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-stone-900">
                        <Banknote className="w-4 h-4 text-brand-700" />
                        <span>{t.checkout.cod}</span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5">{t.checkout.codDesc}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('BKASH')}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === 'BKASH'
                          ? 'border-pink-600 bg-pink-50/60'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-stone-900">
                        <Smartphone className="w-4 h-4 text-pink-600" />
                        <span>{t.checkout.bkash}</span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5">{t.checkout.bkashDesc}</p>
                    </button>
                  </div>

                  {/* bKash Manual Fields */}
                  {paymentMethod === 'BKASH' && (
                    <div className="mt-3 p-3.5 rounded-xl bg-pink-50/70 border border-pink-200 space-y-3">
                      <p className="text-xs font-medium text-pink-900 leading-relaxed">
                        {t.checkout.bkashInstruction}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-pink-950 mb-1">
                            {t.checkout.bkashSenderLabel} *
                          </label>
                          <input
                            type="tel"
                            value={bkashSender}
                            onChange={(e) => setBkashSender(e.target.value)}
                            placeholder={t.checkout.bkashSenderPlaceholder}
                            className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-lg border border-pink-200 focus:border-pink-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-pink-950 mb-1">
                            {t.checkout.bkashTrxLabel} *
                          </label>
                          <input
                            type="text"
                            value={bkashTrxId}
                            onChange={(e) => setBkashTrxId(e.target.value)}
                            placeholder={t.checkout.bkashTrxPlaceholder}
                            className="w-full px-3 py-2 text-xs sm:text-sm bg-white rounded-lg border border-pink-200 focus:border-pink-500 outline-none uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Price Totals Box */}
              <div className="rounded-2xl bg-brand-950 text-white p-4 space-y-2">
                <div className="flex justify-between text-xs sm:text-sm text-brand-200">
                  <span>{t.checkout.subtotal}</span>
                  <span className="font-semibold text-white">৳{subtotal}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm text-brand-200">
                  <span>{t.checkout.deliveryCharge}</span>
                  <span className="font-semibold text-white">৳{deliveryFee}</span>
                </div>
                <div className="pt-2 border-t border-white/15 flex items-center justify-between">
                  <span className="text-sm sm:text-base font-bold">{t.checkout.grandTotal}</span>
                  <span className="text-xl sm:text-2xl font-extrabold text-honey-400">
                    ৳{grandTotal}
                  </span>
                </div>
              </div>

              {/* Submit Order Button */}
              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm sm:text-base shadow-md transition-all active:scale-[0.99] disabled:opacity-60"
              >
                <ShieldCheck className="w-5 h-5 text-honey-300" />
                <span>
                  {isSubmitting
                    ? t.checkout.placingOrder
                    : `${t.checkout.placeOrder} — ৳${grandTotal}`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
