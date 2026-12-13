import React, { useState } from 'react';
import {
  X,
  Lock,
  LayoutDashboard,
  ShoppingBag,
  Package,
  TrendingUp,
  Clock,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Search,
  RotateCcw,
  LogOut,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/initialData';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

const EMPTY_PRODUCT_FORM = {
  id: null,
  nameEn: '',
  nameBn: '',
  category: 'organic-food',
  image: '',
  descriptionEn: '',
  descriptionBn: '',
  deliveryNoteEn: '',
  deliveryNoteBn: '',
  benefitsEnText: '',
  benefitsBnText: '',
  inStock: true,
  variations: [{ id: 'var-1', label: '500g', price: 500, oldPrice: 600 }],
};

export default function AdminDashboardModal({
  isOpen,
  onClose,
  t,
  lang,
  products,
  orders,
  isRefreshingOrders,
  cloudConnected,
  cloudError,
  onAdminAuthenticated,
  onRefreshOrders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSaveProduct,
  onToggleProductStock,
  onToggleComingSoon,
  onDeleteProduct,
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Orders filter state
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');

  // Product editor state
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    const entered = pinInput.trim();
    if (entered === STORE_CONFIG.adminPin) {
      setIsAuthenticated(true);
      setPinError('');
      setPinInput('');
      onAdminAuthenticated?.(entered);
    } else {
      setPinError(t.admin.invalidPin);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('overview');
    setIsEditingProduct(false);
    onClose();
  };

  // Dashboard Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.grandTotal) || 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const totalProducts = products.length;

  // Filtered Orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = orderStatusFilter === 'All' || order.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.customer.fullName.toLowerCase().includes(q) ||
      order.customer.phone.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // 1-Click Excel (.csv with UTF-8 BOM + leading-zero preserved BD phone numbers)
  const handleExportExcel = (ordersToExport) => {
    if (!ordersToExport || ordersToExport.length === 0) return;

    const escapeCsv = (val) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    // Preserve leading 0 on Bangladeshi phone numbers in Microsoft Excel
    const preserveText = (val) => {
      const cleaned = String(val ?? '').trim();
      if (!cleaned) return '""';
      return `"=""${cleaned.replace(/"/g, '""')}"""`;
    };

    const headers = [
      'Order ID',
      'Date & Time',
      'Status',
      'Customer Name',
      'Phone',
      'Email',
      'Full Address',
      'Delivery Area',
      'Items',
      'Subtotal (BDT)',
      'Delivery Fee (BDT)',
      'Grand Total (BDT)',
      'Payment Method',
      'bKash Sender',
      'bKash TrxID',
    ];

    const rows = ordersToExport.map((order) => {
      const itemsText = (order.items || [])
        .map(
          (item) =>
            `${item.nameBn || item.nameEn} (${item.variationLabel}) x${item.quantity} = ${
              item.price * item.quantity
            }`
        )
        .join(' | ');

      return [
        escapeCsv(order.id),
        escapeCsv(order.createdAt ? new Date(order.createdAt).toLocaleString() : ''),
        escapeCsv(order.status),
        escapeCsv(order.customer?.fullName || ''),
        preserveText(order.customer?.phone || ''),
        escapeCsv(order.customer?.email || ''),
        escapeCsv(order.customer?.address || ''),
        escapeCsv(
          order.deliveryArea === 'insideDhaka' ? 'Inside Dhaka (70)' : 'Outside Dhaka (130)'
        ),
        escapeCsv(itemsText),
        escapeCsv(order.subtotal ?? 0),
        escapeCsv(order.deliveryFee ?? 0),
        escapeCsv(order.grandTotal ?? 0),
        escapeCsv(order.paymentMethod === 'BKASH' ? 'bKash Manual' : 'Cash on Delivery'),
        preserveText(order.bkashDetails?.senderNumber || ''),
        escapeCsv(order.bkashDetails?.trxId || ''),
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    const statusTag = orderStatusFilter === 'All' ? 'All' : orderStatusFilter;
    link.href = url;
    link.download = `MujahidAgro-Orders-${statusTag}-${dateTag}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Product Editor Handlers
  const openCreateProduct = () => {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      variations: [{ id: `var-${Date.now()}`, label: '500g', price: 450, oldPrice: 520 }],
    });
    setIsEditingProduct(true);
  };

  const openEditProduct = (product) => {
    setProductForm({
      id: product.id,
      nameEn: product.nameEn || '',
      nameBn: product.nameBn || '',
      category: product.category || 'organic-food',
      image: product.image || '',
      descriptionEn: product.descriptionEn || '',
      descriptionBn: product.descriptionBn || '',
      deliveryNoteEn: product.deliveryNoteEn || '',
      deliveryNoteBn: product.deliveryNoteBn || '',
      benefitsEnText: (product.benefitsEn || []).join(', '),
      benefitsBnText: (product.benefitsBn || []).join(', '),
      inStock: product.inStock ?? true,
      variations:
        product.variations && product.variations.length > 0
          ? product.variations.map((v) => ({ ...v }))
          : [{ id: `var-${Date.now()}`, label: 'Standard', price: 100, oldPrice: 0 }],
    });
    setIsEditingProduct(true);
  };

  const handleVariationChange = (idx, field, value) => {
    setProductForm((prev) => {
      const nextVars = prev.variations.map((v, i) =>
        i === idx
          ? {
              ...v,
              [field]: field === 'label' ? value : Number(value) || 0,
              ...(field === 'label' ? { labelBn: value, labelEn: value } : {}),
            }
          : v
      );
      return { ...prev, variations: nextVars };
    });
  };

  const addVariationRow = () => {
    setProductForm((prev) => ({
      ...prev,
      variations: [
        ...prev.variations,
        { id: `var-${Date.now()}-${prev.variations.length}`, label: '', price: 0, oldPrice: 0 },
      ],
    }));
  };

  const removeVariationRow = (idx) => {
    setProductForm((prev) => ({
      ...prev,
      variations:
        prev.variations.length > 1
          ? prev.variations.filter((_, i) => i !== idx)
          : prev.variations,
    }));
  };

  const handleSaveProductSubmit = (e) => {
    e.preventDefault();
    const cleanedVariations = productForm.variations
      .filter((v) => v.label.trim() && Number(v.price) > 0)
      .map((v, i) => ({
        id: v.id || `var-${Date.now()}-${i}`,
        label: v.label.trim(),
        price: Number(v.price),
        oldPrice: Number(v.oldPrice) || 0,
      }));

    if (!productForm.nameEn.trim() || cleanedVariations.length === 0) return;

    const payload = {
      id: productForm.id,
      nameEn: productForm.nameEn.trim(),
      nameBn: productForm.nameBn.trim() || productForm.nameEn.trim(),
      category: productForm.category,
      image:
        productForm.image.trim() ||
        'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
      descriptionEn: productForm.descriptionEn.trim(),
      descriptionBn: productForm.descriptionBn.trim() || productForm.descriptionEn.trim(),
      deliveryNoteEn: productForm.deliveryNoteEn.trim(),
      deliveryNoteBn: productForm.deliveryNoteBn.trim(),
      benefitsEn: productForm.benefitsEnText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      benefitsBn: productForm.benefitsBnText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      inStock: productForm.inStock,
      variations: cleanedVariations,
    };

    onSaveProduct(payload);
    setIsEditingProduct(false);
  };

  const getStatusBadgeClasses = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-stone-950/70 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      {!isAuthenticated ? (
        /* Admin PIN Login Screen */
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-fade-in-scale relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-stone-100 text-stone-500 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-950 text-honey-400 flex items-center justify-center mb-3 shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-stone-900">{t.admin.loginTitle}</h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">{t.admin.loginSubtitle}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder={t.admin.pinPlaceholder}
                className="w-full px-4 py-3 text-center text-base tracking-widest font-bold rounded-xl border border-stone-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-100 outline-none"
              />
              <p className="text-center text-xs text-stone-400 mt-2">{t.admin.pinHint}</p>
            </div>

            {pinError && (
              <p className="text-xs font-semibold text-rose-600 text-center bg-rose-50 py-2 px-3 rounded-lg border border-rose-200">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm shadow-sm transition-colors"
            >
              {t.admin.loginBtn}
            </button>
          </form>
        </div>
      ) : (
        /* Full Admin Dashboard */
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-fade-in-scale relative w-full max-w-6xl bg-[#FAF9F6] rounded-3xl shadow-2xl overflow-hidden h-[92vh] flex flex-col"
        >
          {/* Top Bar */}
          <div className="px-5 sm:px-6 py-4 bg-brand-950 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-800 text-honey-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold leading-tight">
                  {t.admin.dashboardTitle}
                </h2>
                <p className="text-[11px] text-brand-300 flex items-center gap-1.5">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      cloudConnected ? 'bg-emerald-400' : 'bg-honey-400'
                    }`}
                  />
                  <span>
                    {cloudConnected
                      ? lang === 'bn'
                        ? 'PostgreSQL ক্লাউড ডাটাবেজ কানেক্টেড (লাইভ)'
                        : 'Cloud PostgreSQL Synced (Live)'
                      : lang === 'bn'
                        ? 'অফলাইন / লোকাল ক্যাশ মোড'
                        : 'Offline / Local Cache Mode'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isRefreshingOrders}
                onClick={onRefreshOrders}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-700 text-brand-50 text-xs font-bold border border-brand-700 transition-colors disabled:opacity-60"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                <span>{lang === 'bn' ? 'রিফ্রেশ' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.admin.logout}</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-5 sm:px-6 bg-white border-b border-stone-200 flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
              { id: 'orders', label: `${t.admin.tabs.orders} (${orders.length})`, icon: ShoppingBag },
              { id: 'products', label: `${t.admin.tabs.products} (${products.length})`, icon: Package },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsEditingProduct(false);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-brand-900 text-brand-900'
                      : 'border-transparent text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Dashboard Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {!cloudConnected && cloudError && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-semibold">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    {lang === 'bn'
                      ? `ক্লাউড ডাটাবেজের সাথে সংযোগ পাওয়া যাচ্ছে না: ${cloudError}`
                      : `Cloud database sync failed: ${cloudError}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRefreshOrders}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry Sync'}
                </button>
              </div>
            )}
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {t.admin.stats.revenue}
                      </span>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-brand-950">
                      ৳{totalRevenue.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {t.admin.stats.orders}
                      </span>
                      <ShoppingBag className="w-4 h-4 text-brand-700" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                      {totalOrders}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {t.admin.stats.pending}
                      </span>
                      <Clock className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                      {pendingOrders}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs">
                    <div className="flex items-center justify-between text-stone-500 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {t.admin.stats.products}
                      </span>
                      <Package className="w-4 h-4 text-honey-600" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                      {totalProducts}
                    </p>
                  </div>
                </div>

                {/* Recent Orders Snapshot */}
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-stone-100 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-stone-900">
                      {t.admin.orders.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-brand-800 hover:underline"
                    >
                      Manage All →
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div>
                          <span className="font-extrabold text-brand-900">{order.id}</span>
                          <span className="mx-2 text-stone-300">•</span>
                          <span className="font-semibold text-stone-800">
                            {order.customer.fullName}
                          </span>
                          <span className="ml-2 text-stone-500">({order.customer.phone})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-stone-900">৳{order.grandTotal}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClasses(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: ORDER MANAGEMENT */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Status Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {['All', ...ORDER_STATUSES].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderStatusFilter(status)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                          orderStatusFilter === status
                            ? 'bg-brand-900 text-white border-brand-900'
                            : 'bg-white text-stone-600 border-stone-200 hover:border-brand-400'
                        }`}
                      >
                        {status === 'All' ? t.admin.orders.filterAll : status}
                      </button>
                    ))}
                  </div>

                  {/* Order Search & Excel Export */}
                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder={t.admin.orders.searchPlaceholder}
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white rounded-xl border border-stone-200 focus:border-brand-700 outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={() => handleExportExcel(filteredOrders)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {t.admin.orders.exportExcel} ({filteredOrders.length})
                      </span>
                    </button>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
                    {t.admin.orders.empty}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-stone-100">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-base font-extrabold text-brand-950">
                                {order.id}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClasses(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>

                          {/* Status Selector & Delete Order */}
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="text-xs font-bold text-stone-500">
                              {t.admin.orders.updateStatus}:
                            </label>
                            <select
                              value={order.status}
                              onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                              className="px-3 py-1.5 rounded-xl border border-stone-300 bg-stone-50 text-xs font-bold text-stone-900 focus:border-brand-700 outline-none cursor-pointer"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`${t.admin.orders.deleteConfirm} (${order.id})`)) {
                                  onDeleteOrder(order.id);
                                }
                              }}
                              aria-label={`${t.admin.orders.deleteOrder} ${order.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.admin.orders.deleteOrder}</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="space-y-1">
                            <p className="font-bold uppercase text-[10px] tracking-wider text-stone-400">
                              {t.admin.orders.customer}
                            </p>
                            <p className="font-bold text-stone-900 text-sm">
                              {order.customer.fullName}
                            </p>
                            <p className="text-stone-600">{order.customer.phone}</p>
                            {order.customer.email && (
                              <p className="text-stone-500">{order.customer.email}</p>
                            )}
                            <p className="text-stone-700">{order.customer.address}</p>
                          </div>

                          <div className="space-y-1">
                            <p className="font-bold uppercase text-[10px] tracking-wider text-stone-400">
                              {t.admin.orders.items}
                            </p>
                            <ul className="space-y-1 text-stone-700">
                              {order.items.map((item) => (
                                <li key={`${item.productId}-${item.variationId}`}>
                                  • {lang === 'bn' ? item.nameBn : item.nameEn} (
                                  {item.variationLabel}) × {item.quantity} —{' '}
                                  <strong>৳{item.price * item.quantity}</strong>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1">
                            <p className="font-bold uppercase text-[10px] tracking-wider text-stone-400">
                              {t.admin.orders.payment} &amp; {t.admin.orders.total}
                            </p>
                            <p className="font-bold text-stone-800">
                              {order.paymentMethod === 'BKASH'
                                ? `bKash Manual (${order.bkashDetails?.senderNumber || ''} / TrxID: ${
                                    order.bkashDetails?.trxId || ''
                                  })`
                                : 'Cash on Delivery'}
                            </p>
                            <p className="text-stone-600">
                              Zone:{' '}
                              {order.deliveryArea === 'insideDhaka'
                                ? 'Inside Dhaka (৳70)'
                                : 'Outside Dhaka (৳130)'}
                            </p>
                            <p className="text-base font-extrabold text-brand-900 pt-1">
                              Grand Total: ৳{order.grandTotal}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PRODUCT MANAGEMENT */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                {!isEditingProduct ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-base font-extrabold text-stone-900">
                        {t.admin.products.title}
                      </h3>
                      <button
                        type="button"
                        onClick={openCreateProduct}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t.admin.products.addNew}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className="bg-white rounded-2xl border border-stone-200 p-4 flex gap-4 shadow-xs"
                        >
                          <img
                            src={product.image}
                            alt={product.nameEn}
                            className="w-24 h-24 rounded-xl object-cover bg-stone-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h4 className="text-sm font-extrabold text-stone-900 leading-snug">
                                    {product.nameEn}
                                  </h4>
                                  <p className="text-xs text-stone-500 leading-snug">
                                    {product.nameBn}
                                  </p>
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-bold shrink-0">
                                  {product.category === 'organic-food'
                                    ? 'Organic Food'
                                    : 'Home Essentials'}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-1 mt-2">
                                {product.variations.map((v) => (
                                  <span
                                    key={v.id || v.label}
                                    className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-900 text-[11px] font-semibold"
                                  >
                                    {v.label}: ৳{v.price}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-stone-100">
                              <button
                                type="button"
                                onClick={() => onToggleProductStock(product.id)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                  product.inStock
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'
                                }`}
                              >
                                {product.inStock ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {product.inStock
                                    ? t.admin.products.inStock
                                    : t.admin.products.outOfStock}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleComingSoon(product.id)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                  product.comingSoon
                                    ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                    : 'bg-brand-50 text-brand-900 border-brand-200 hover:bg-brand-100'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                <span>
                                  {product.comingSoon
                                    ? t.admin.products.comingSoon
                                    : t.admin.products.liveNow}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditProduct(product)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(t.admin.products.deleteConfirm)) {
                                    onDeleteProduct(product.id);
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 ml-auto transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  /* Add / Edit Product Form */
                  <form
                    onSubmit={handleSaveProductSubmit}
                    className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                      <h3 className="text-base font-extrabold text-stone-900">
                        {productForm.id ? t.admin.products.editProduct : t.admin.products.addNew}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsEditingProduct(false)}
                        className="text-xs font-bold text-stone-500 hover:text-stone-800"
                      >
                        {t.admin.products.cancel}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.nameEn} *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.nameEn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, nameEn: e.target.value })
                          }
                          placeholder="e.g., Mustard Oil (Ghani)"
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.nameBn} *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.nameBn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, nameBn: e.target.value })
                          }
                          placeholder="যেমন: ঘানি ভাঙা খাঁটি সরিষার তেল"
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.category}
                        </label>
                        <select
                          value={productForm.category}
                          onChange={(e) =>
                            setProductForm({ ...productForm, category: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none bg-white"
                        >
                          <option value="organic-food">Organic Food</option>
                          <option value="home-essentials">Home Essentials</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.imageUrl} *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.image}
                          onChange={(e) =>
                            setProductForm({ ...productForm, image: e.target.value })
                          }
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.descEn}
                        </label>
                        <textarea
                          rows={2}
                          value={productForm.descriptionEn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, descriptionEn: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.descBn}
                        </label>
                        <textarea
                          rows={2}
                          value={productForm.descriptionBn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, descriptionBn: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.deliveryNoteEn}
                        </label>
                        <input
                          type="text"
                          value={productForm.deliveryNoteEn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, deliveryNoteEn: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.deliveryNoteBn}
                        </label>
                        <input
                          type="text"
                          value={productForm.deliveryNoteBn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, deliveryNoteBn: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.benefitsEn}
                        </label>
                        <input
                          type="text"
                          value={productForm.benefitsEnText}
                          onChange={(e) =>
                            setProductForm({ ...productForm, benefitsEnText: e.target.value })
                          }
                          placeholder="100% pure, Cold pressed, Chemical free"
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          {t.admin.products.benefitsBn}
                        </label>
                        <input
                          type="text"
                          value={productForm.benefitsBnText}
                          onChange={(e) =>
                            setProductForm({ ...productForm, benefitsBnText: e.target.value })
                          }
                          placeholder="১০০% খাঁটি, কাঠের ঘানিতে ভাঙা, ভেজালমুক্ত"
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 focus:border-brand-700 outline-none"
                        />
                      </div>
                    </div>

                    {/* Variations Builder */}
                    <div className="pt-2 border-t border-stone-100 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
                          {t.admin.products.variations} *
                        </label>
                        <button
                          type="button"
                          onClick={addVariationRow}
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-800 hover:text-brand-950"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.admin.products.addVariation}</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {productForm.variations.map((v, idx) => (
                          <div
                            key={v.id || idx}
                            className="grid grid-cols-12 gap-2 items-center bg-stone-50 p-2.5 rounded-xl border border-stone-200"
                          >
                            <div className="col-span-5">
                              <input
                                type="text"
                                required
                                value={v.label}
                                onChange={(e) =>
                                  handleVariationChange(idx, 'label', e.target.value)
                                }
                                placeholder={t.admin.products.varLabel}
                                className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white rounded-lg border border-stone-300 outline-none"
                              />
                            </div>
                            <div className="col-span-3">
                              <input
                                type="number"
                                required
                                min="1"
                                value={v.price}
                                onChange={(e) =>
                                  handleVariationChange(idx, 'price', e.target.value)
                                }
                                placeholder={t.admin.products.varPrice}
                                className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white rounded-lg border border-stone-300 outline-none"
                              />
                            </div>
                            <div className="col-span-3">
                              <input
                                type="number"
                                min="0"
                                value={v.oldPrice}
                                onChange={(e) =>
                                  handleVariationChange(idx, 'oldPrice', e.target.value)
                                }
                                placeholder={t.admin.products.varOldPrice}
                                className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white rounded-lg border border-stone-300 outline-none"
                              />
                            </div>
                            <div className="col-span-1 text-right">
                              <button
                                type="button"
                                onClick={() => removeVariationRow(idx)}
                                disabled={productForm.variations.length === 1}
                                className="p-1.5 text-stone-400 hover:text-rose-600 disabled:opacity-30"
                                aria-label="Remove variation"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => setIsEditingProduct(false)}
                        className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-bold"
                      >
                        {t.admin.products.cancel}
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-800 text-white text-xs sm:text-sm font-bold shadow-sm"
                      >
                        {t.admin.products.saveProduct}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
