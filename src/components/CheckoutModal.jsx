import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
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
import { BD_LOCATIONS } from '../data/bdLocations';
import LocationSelector from './LocationSelector';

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
  const [selectedDistrictId, setSelectedDistrictId] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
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
    setSelectedDistrictId('');
    setSelectedAreaId('');
    setStreetLandmark('');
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

  const districtObj = useMemo(
    () => BD_LOCATIONS.find((d) => d.id === selectedDistrictId) || null,
    [selectedDistrictId]
  );

  const areaObj = useMemo(
    () => districtObj?.areas.find((a) => a.id === selectedAreaId) || null,
    [districtObj, selectedAreaId]
  );

  // Automatic Delivery Zone & Fee Calculation from Selected District + Thana/Upazila
  const resolvedZone = useMemo(() => {
    if (!districtObj || !areaObj) return null;
    return areaObj.zone; // 'insideDhaka' (70) or 'outsideDhaka' (130)
  }, [districtObj, areaObj]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee =
    resolvedZone === 'insideDhaka'
      ? STORE_CONFIG.deliveryFees.insideDhaka
      : resolvedZone === 'outsideDhaka'
        ? STORE_CONFIG.deliveryFees.outsideDhaka
        : 0;
  const grandTotal = subtotal + deliveryFee;

  const composeFullAddress = () => {
    const landmark = streetLandmark.trim();
    if (districtObj && areaObj) {
      return `${landmark}, থানা/এলাকা: ${areaObj.bn}, জেলা: ${districtObj.bn}`;
    }
    if (districtObj) {
      return `${landmark}, জেলা: ${districtObj.bn}`;
    }
    return landmark;
  };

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
    if (!districtObj) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার জেলা নির্বাচন করুন।'
          : 'Please select your delivery district.'
      );
      return;
    }
    if (!areaObj) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার থানা / উপজেলা বা এলাকা নির্বাচন করুন।'
          : 'Please select your Thana / Upazila / Area.'
      );
      return;
    }
    if (!streetLandmark.trim() || streetLandmark.trim().length < 3) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে বাসা/রোড অথবা বাজার/গ্রামের নাম লিখুন।'
          : 'Please enter your house/road or bazar/village landmark.'
      );
      return;
    }
    if (email.trim() && !emailRegex.test(email.trim())) {
      setError(t.checkout.validation.emailInvalid);
      return;
    }
    if (paymentMethod === 'BKASH' && (!bkashSender.trim() || !bkashTrxId.trim())) {
      setError(t.checkout.validation.bkashRequired);
      return;
    }

    const finalDeliveryArea = resolvedZone || 'outsideDhaka';
    const finalDeliveryFee =
      finalDeliveryArea === 'insideDhaka'
        ? STORE_CONFIG.deliveryFees.insideDhaka
        : STORE_CONFIG.deliveryFees.outsideDhaka;
    const finalGrandTotal = subtotal + finalDeliveryFee;

    setIsSubmitting(true);
    try {
      const orderPayload = {
        customer: {
          fullName: fullName.trim(),
          phone: cleanPhone,
          email: email.trim(),
          address: composeFullAddress(),
        },
        deliveryArea: finalDeliveryArea,
        deliveryFee: finalDeliveryFee,
        paymentMethod,
        bkashDetails:
          paymentMethod === 'BKASH'
            ? { senderNumber: bkashSender.trim(), trxId: bkashTrxId.trim().toUpperCase() }
            : null,
        items,
        subtotal,
        grandTotal: finalGrandTotal,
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
      `ঠিকানা: ${composeFullAddress()}`,
      `এলাকা: ${resolvedZone === 'insideDhaka' ? 'ঢাকা সিটি (৳৭০)' : 'ঢাকার বাইরে (৳১৩০)'}`,
      `পেমেন্ট: ${paymentMethod === 'BKASH' ? `bKash (${bkashSender} / ${bkashTrxId})` : 'Cash on Delivery'}`,
      'পণ্য:',
      itemLines,
      `মোট: ৳${grandTotal}`,
    ].join('\n');
    return `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.checkout.title}
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in-scale relative w-full max-w-2xl bg-white rounded-2xl border border-[#E2E0D8] shadow-2xl overflow-hidden my-auto max-h-[93vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#151A17]">
              {confirmedOrder ? t.checkout.confirmation.badge : t.checkout.title}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-[#646D68] mt-0.5">{t.checkout.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-lg hover:bg-[#ECEAE3] text-[#454E49] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {confirmedOrder ? (
            /* Order Confirmation Screen */
            <div className="text-center py-2 space-y-5">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EAF5EE] text-[#184A34] flex items-center justify-center border border-[#CBE4D5]">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#151A17]">
                  {t.checkout.confirmation.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#565F5A] mt-1.5 max-w-md mx-auto">
                  {t.checkout.confirmation.subtitle}
                </p>
              </div>

              {/* Order ID Box */}
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F4F8F5] border border-[#D4E6DC]">
                <div className="text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#184A34]">
                    {t.checkout.confirmation.orderIdLabel}
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-[#151A17] tracking-tight">
                    {confirmedOrder.id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EDF5F0] border border-[#D4E6DC] text-xs font-bold text-[#184A34] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F8A58]" />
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

              {confirmedOrder.customer.email && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F4EF] text-[#454E49] text-xs font-medium">
                  <Mail className="w-3.5 h-3.5 text-[#184A34] shrink-0" />
                  <span>
                    {t.checkout.confirmation.invoiceSent}{' '}
                    <strong className="text-[#151A17]">{confirmedOrder.customer.email}</strong>
                  </span>
                </div>
              )}

              {/* Confirmation Summary Card */}
              <div className="text-left bg-[#F8F7F3] rounded-xl border border-[#E5E3DC] p-4 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#646D68]">
                  {t.checkout.confirmation.summaryTitle}
                </h4>
                <div className="divide-y divide-[#E5E3DC] text-xs sm:text-sm">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variationId}`}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-[#2D3531] font-medium">
                        {lang === 'bn' ? item.nameBn : item.nameEn} ({item.variationLabel}) ×{' '}
                        {item.quantity}
                      </span>
                      <span className="font-bold text-[#151A17]">
                        ৳{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#E5E3DC] space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#565F5A]">
                    <span>{t.checkout.deliveryCharge}</span>
                    <span>৳{confirmedOrder.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#151A17] pt-1">
                    <span>{t.checkout.grandTotal}</span>
                    <span>৳{confirmedOrder.grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.id;
                    onClose();
                    onTrackOrder(id);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5F4EF] border border-[#D8D6CE] text-[#1D2420] font-bold text-xs sm:text-sm transition-colors"
                >
                  <PackageSearch className="w-4 h-4 text-[#184A34]" />
                  <span>{t.checkout.confirmation.trackThisOrder}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#184A34] hover:bg-[#123827] text-white font-bold text-xs sm:text-sm transition-colors"
                >
                  <span>{t.checkout.confirmation.continueShopping}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Guest Checkout Form */
            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              {/* Order Summary Preview */}
              <div className="rounded-xl bg-[#F8F7F3] border border-[#E5E3DC] p-3.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#646D68] mb-2">
                  {t.checkout.orderSummary} ({items.reduce((s, i) => s + i.quantity, 0)})
                </h3>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variationId}`}
                      className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.nameEn}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#ECEAE3] border border-[#E2E0D8]"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#151A17] truncate">
                            {lang === 'bn' ? item.nameBn : item.nameEn}
                          </p>
                          <p className="text-[11px] text-[#646D68]">
                            {item.variationLabel} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-[#151A17] shrink-0 tabular-nums">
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
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-[#1E9E54] hover:bg-[#198747] text-white font-bold text-xs sm:text-sm transition-colors"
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
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#646D68]">
                  {t.checkout.customerInfo}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#2D3531] mb-1">
                      {t.checkout.fullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.checkout.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8D6CE] focus:border-[#184A34] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#2D3531] mb-1">
                      {t.checkout.phone} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.checkout.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D8D6CE] focus:border-[#184A34] outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Pro Searchable Cascading Location Picker (District -> Thana/Upazila + GPS + Auto Fee) */}
                <LocationSelector
                  lang={lang}
                  selectedDistrictId={selectedDistrictId}
                  selectedAreaId={selectedAreaId}
                  streetLandmark={streetLandmark}
                  onSelectDistrict={setSelectedDistrictId}
                  onSelectArea={setSelectedAreaId}
                  onChangeStreetLandmark={setStreetLandmark}
                  deliveryFee={deliveryFee}
                  resolvedZone={resolvedZone}
                />

                {/* Optional Email */}
                <div>
                  <label className="block text-xs font-bold text-[#2D3531] mb-1">
                    {t.checkout.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.checkout.emailPlaceholder}
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D8D6CE] focus:border-[#184A34] outline-none transition-colors"
                  />
                </div>

                {/* Payment Method Selection */}
                <div>
                  <label className="block text-xs font-bold text-[#2D3531] mb-1.5">
                    {t.checkout.paymentMethod} *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        paymentMethod === 'COD'
                          ? 'border-[#184A34] bg-[#F3F8F5] ring-1 ring-[#184A34]'
                          : 'border-[#DFDDD6] hover:border-[#B9B6AC]'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-[#151A17]">
                        <Banknote className="w-4 h-4 text-[#184A34]" />
                        <span>{t.checkout.cod}</span>
                      </div>
                      <p className="text-[11px] text-[#646D68] mt-0.5">{t.checkout.codDesc}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('BKASH')}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        paymentMethod === 'BKASH'
                          ? 'border-pink-600 bg-pink-50/50 ring-1 ring-pink-600'
                          : 'border-[#DFDDD6] hover:border-[#B9B6AC]'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-[#151A17]">
                        <Smartphone className="w-4 h-4 text-pink-600" />
                        <span>{t.checkout.bkash}</span>
                      </div>
                      <p className="text-[11px] text-[#646D68] mt-0.5">{t.checkout.bkashDesc}</p>
                    </button>
                  </div>

                  {paymentMethod === 'BKASH' && (
                    <div className="mt-3 p-3.5 rounded-xl bg-pink-50/60 border border-pink-200 space-y-2.5">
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
              <div className="rounded-xl bg-gradient-to-r from-[#091D36] via-[#0F3866] to-[#0C5E67] text-white p-4 space-y-2">
                <div className="flex justify-between text-xs sm:text-sm text-sky-100/85">
                  <span>{t.checkout.subtotal}</span>
                  <span className="font-semibold text-white tabular-nums">৳{subtotal}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm text-sky-100/85">
                  <span>{t.checkout.deliveryCharge}</span>
                  <span className="font-semibold text-white tabular-nums">
                    {resolvedZone
                      ? `৳${deliveryFee}`
                      : lang === 'bn'
                        ? 'লোকেশন সিলেক্ট করুন'
                        : 'Select location'}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/15 flex items-center justify-between">
                  <span className="text-sm sm:text-base font-bold">{t.checkout.grandTotal}</span>
                  <span className="text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums">
                    ৳{grandTotal}
                  </span>
                </div>
              </div>

              {/* Submit Order Button */}
              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706] hover:from-[#DC4C06] hover:to-[#C26A04] text-white font-extrabold text-sm sm:text-base shadow-[0_10px_22px_-6px_rgba(234,88,12,0.45)] transition-all active:scale-[0.99] disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4 text-white" />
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
