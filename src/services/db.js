import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/initialData';

/**
 * ============================================================================
 * MujahidAgro Cloud + Local Data Service (`src/services/db.js`)
 * ============================================================================
 * Uses Vercel Serverless Functions (`/api/orders` & `/api/products`) backed by
 * Private Vercel Blob Storage so orders placed from ANY customer device appear
 * live inside the Admin Dashboard and Order Tracking from any phone or PC.
 * Automatically falls back to `localStorage` when running offline / pure static.
 * ============================================================================
 */

const STORAGE_KEYS = {
  PRODUCTS: 'mujahid_agro_products_v2',
  ORDERS: 'mujahid_agro_orders_v2',
  ORDER_SEQ: 'mujahid_agro_order_seq_v2',
  CART: 'mujahid_agro_cart_v2',
  LANG: 'mujahid_agro_lang_v2',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[MujahidAgro DB] Failed to persist ${key}:`, err);
  }
}

async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('NON_JSON_API_RESPONSE');
  }
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------------------------
// PRODUCTS CRUD (Cloud + Local Cache)
// ---------------------------

export function getProducts() {
  const existing = safeRead(STORAGE_KEYS.PRODUCTS, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    safeWrite(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  }
  return existing;
}

export async function fetchProductsFromCloud() {
  try {
    const data = await apiRequest('/api/products', { method: 'GET' });
    if (Array.isArray(data?.products) && data.products.length > 0) {
      safeWrite(STORAGE_KEYS.PRODUCTS, data.products);
      return data.products;
    }
    return getProducts();
  } catch {
    return getProducts();
  }
}

async function syncProductsToCloud(updatedList, adminPin) {
  safeWrite(STORAGE_KEYS.PRODUCTS, updatedList);
  if (!adminPin) return updatedList;
  try {
    await apiRequest('/api/products', {
      method: 'PUT',
      headers: { 'x-admin-pin': adminPin },
      body: JSON.stringify({ products: updatedList }),
    });
  } catch (err) {
    console.warn('[MujahidAgro DB] Cloud product sync skipped/failed:', err.message);
  }
  return updatedList;
}

export async function saveProduct(productData, currentProducts, adminPin) {
  const products = Array.isArray(currentProducts) ? currentProducts : getProducts();
  const isUpdate = Boolean(productData.id && products.some((p) => p.id === productData.id));

  let updatedList;
  if (isUpdate) {
    updatedList = products.map((p) => (p.id === productData.id ? { ...p, ...productData } : p));
  } else {
    const newProduct = {
      ...productData,
      id: `prod-${Date.now()}`,
      inStock: productData.inStock ?? true,
      comingSoon: productData.comingSoon ?? false,
    };
    updatedList = [newProduct, ...products];
  }

  return syncProductsToCloud(updatedList, adminPin);
}

export async function toggleProductStock(productId, currentProducts, adminPin) {
  const products = Array.isArray(currentProducts) ? currentProducts : getProducts();
  const updatedList = products.map((p) =>
    p.id === productId ? { ...p, inStock: !p.inStock } : p
  );
  return syncProductsToCloud(updatedList, adminPin);
}

export async function toggleProductComingSoon(productId, currentProducts, adminPin) {
  const products = Array.isArray(currentProducts) ? currentProducts : getProducts();
  const updatedList = products.map((p) =>
    p.id === productId ? { ...p, comingSoon: !p.comingSoon } : p
  );
  return syncProductsToCloud(updatedList, adminPin);
}

export async function deleteProduct(productId, currentProducts, adminPin) {
  const products = Array.isArray(currentProducts) ? currentProducts : getProducts();
  const updatedList = products.filter((p) => p.id !== productId);
  return syncProductsToCloud(updatedList, adminPin);
}

// ---------------------------
// ORDERS CRUD & LIVE TRACKING (Cloud-First)
// ---------------------------

export function getOrders() {
  const existing = safeRead(STORAGE_KEYS.ORDERS, null);
  if (!existing || !Array.isArray(existing)) {
    safeWrite(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    safeWrite(STORAGE_KEYS.ORDER_SEQ, 1000);
    return INITIAL_ORDERS;
  }
  return existing;
}

export async function fetchOrdersFromCloud(adminPin) {
  try {
    const data = await apiRequest('/api/orders', {
      method: 'GET',
      headers: { 'x-admin-pin': adminPin },
    });
    if (Array.isArray(data?.orders)) {
      safeWrite(STORAGE_KEYS.ORDERS, data.orders);
      return { orders: data.orders, cloudConnected: true };
    }
    return { orders: getOrders(), cloudConnected: false };
  } catch (err) {
    if (err.status === 401) throw err;
    console.warn('[MujahidAgro DB] Falling back to local orders:', err.message);
    return { orders: getOrders(), cloudConnected: false };
  }
}

function generateLocalOrderId() {
  const orders = getOrders();
  let maxSeq = safeRead(STORAGE_KEYS.ORDER_SEQ, 1000);
  orders.forEach((order) => {
    const match = String(order.id).match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxSeq) maxSeq = num;
    }
  });
  const nextSeq = maxSeq + 1;
  safeWrite(STORAGE_KEYS.ORDER_SEQ, nextSeq);
  return `#MA-${nextSeq}`;
}

export async function createOrder(orderPayload) {
  try {
    const data = await apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload),
    });
    if (data?.order) {
      const updatedLocal = [data.order, ...getOrders().filter((o) => o.id !== data.order.id)];
      safeWrite(STORAGE_KEYS.ORDERS, updatedLocal);
      return { order: data.order, orders: updatedLocal, cloudSaved: true };
    }
  } catch (err) {
    console.warn('[MujahidAgro DB] Cloud order POST unavailable, saving locally:', err.message);
  }

  // Fallback for offline / local dev without serverless API
  const orders = getOrders();
  const newOrder = {
    ...orderPayload,
    id: generateLocalOrderId(),
    createdAt: new Date().toISOString(),
    status: 'Pending',
  };
  const updatedOrders = [newOrder, ...orders];
  safeWrite(STORAGE_KEYS.ORDERS, updatedOrders);
  return { order: newOrder, orders: updatedOrders, cloudSaved: false };
}

export async function updateOrderStatus(orderId, newStatus, adminPin) {
  try {
    await apiRequest('/api/orders', {
      method: 'PATCH',
      headers: { 'x-admin-pin': adminPin },
      body: JSON.stringify({ id: orderId, status: newStatus }),
    });
  } catch (err) {
    console.warn('[MujahidAgro DB] Cloud status PATCH failed:', err.message);
  }

  const orders = getOrders();
  const updatedOrders = orders.map((order) =>
    order.id === orderId ? { ...order, status: newStatus } : order
  );
  safeWrite(STORAGE_KEYS.ORDERS, updatedOrders);
  return updatedOrders;
}

export async function deleteOrder(orderId, adminPin) {
  try {
    await apiRequest(`/api/orders?id=${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': adminPin },
    });
  } catch (err) {
    console.warn('[MujahidAgro DB] Cloud order DELETE failed:', err.message);
  }

  const orders = getOrders();
  const updatedOrders = orders.filter((order) => order.id !== orderId);
  safeWrite(STORAGE_KEYS.ORDERS, updatedOrders);
  return updatedOrders;
}

export function findOrdersByQuery(rawQuery) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) return [];
  const normalizedQuery = query.replace(/^#/, '');
  const orders = getOrders();

  return orders.filter((order) => {
    const normalizedId = String(order.id).toLowerCase().replace(/^#/, '');
    const normalizedPhone = String(order.customer?.phone || '').replace(/[\s-]/g, '');
    const cleanedSearchPhone = normalizedQuery.replace(/[\s-]/g, '');

    return (
      normalizedId === normalizedQuery ||
      normalizedId.includes(normalizedQuery) ||
      (cleanedSearchPhone.length >= 6 && normalizedPhone.includes(cleanedSearchPhone))
    );
  });
}

export async function findOrdersByQueryAsync(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) return [];
  try {
    const data = await apiRequest(`/api/orders?q=${encodeURIComponent(query)}`, {
      method: 'GET',
    });
    if (Array.isArray(data?.orders)) {
      return data.orders;
    }
  } catch {
    // Fall back to local cache if offline
  }
  return findOrdersByQuery(query);
}

// ---------------------------
// CART & PREFERENCES
// ---------------------------

export function getSavedCart() {
  return safeRead(STORAGE_KEYS.CART, []);
}

export function saveCart(cartItems) {
  safeWrite(STORAGE_KEYS.CART, cartItems);
}

export function getSavedLang() {
  return safeRead(STORAGE_KEYS.LANG, 'bn');
}

export function saveLang(lang) {
  safeWrite(STORAGE_KEYS.LANG, lang);
}
