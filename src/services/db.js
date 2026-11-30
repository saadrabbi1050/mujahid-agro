import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/initialData';

/**
 * ============================================================================
 * MujahidAgro Data Service (`src/services/db.js`)
 * ============================================================================
 * Persists catalog, orders, and cart state in browser storage by default.
 * To connect a centralized Supabase Postgres database, initialize
 * `@supabase/supabase-js` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
 * and swap the storage reads/writes below with Supabase queries.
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

// ---------------------------
// PRODUCTS CRUD
// ---------------------------

export function getProducts() {
  const existing = safeRead(STORAGE_KEYS.PRODUCTS, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    safeWrite(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  }
  return existing;
}

export function saveProduct(productData) {
  const products = getProducts();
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

  safeWrite(STORAGE_KEYS.PRODUCTS, updatedList);
  return updatedList;
}

export function toggleProductStock(productId) {
  const products = getProducts();
  const updatedList = products.map((p) =>
    p.id === productId ? { ...p, inStock: !p.inStock } : p
  );
  safeWrite(STORAGE_KEYS.PRODUCTS, updatedList);
  return updatedList;
}

export function toggleProductComingSoon(productId) {
  const products = getProducts();
  const updatedList = products.map((p) =>
    p.id === productId ? { ...p, comingSoon: !p.comingSoon } : p
  );
  safeWrite(STORAGE_KEYS.PRODUCTS, updatedList);
  return updatedList;
}

export function deleteProduct(productId) {
  const products = getProducts();
  const updatedList = products.filter((p) => p.id !== productId);
  safeWrite(STORAGE_KEYS.PRODUCTS, updatedList);
  return updatedList;
}

// ---------------------------
// ORDERS CRUD & TRACKING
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

function generateNextOrderId() {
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

export function createOrder(orderPayload) {
  const orders = getOrders();
  const newOrder = {
    ...orderPayload,
    id: generateNextOrderId(),
    createdAt: new Date().toISOString(),
    status: 'Pending',
  };
  const updatedOrders = [newOrder, ...orders];
  safeWrite(STORAGE_KEYS.ORDERS, updatedOrders);
  return { order: newOrder, orders: updatedOrders };
}

export function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const updatedOrders = orders.map((order) =>
    order.id === orderId ? { ...order, status: newStatus } : order
  );
  safeWrite(STORAGE_KEYS.ORDERS, updatedOrders);
  return updatedOrders;
}

export function deleteOrder(orderId) {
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
