import { put, get, list, del } from '@vercel/blob';

const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1050';
const ORDERS_PREFIX = 'orders/';
const VALID_STATUSES = new Set(['Pending', 'Confirmed', 'Shipped', 'Delivered']);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

function isAuthorizedAdmin(request) {
  const pin = request.headers.get('x-admin-pin') || '';
  return pin.trim() === ADMIN_PIN;
}

function orderIdToPathname(orderId) {
  const clean = String(orderId || '')
    .trim()
    .replace(/^#/, '')
    .replace(/[^A-Za-z0-9_-]/g, '');
  return `${ORDERS_PREFIX}${clean}.json`;
}

async function readPrivateJson(pathname) {
  try {
    const result = await get(pathname, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function listAllOrders() {
  const allBlobs = [];
  let cursor;
  do {
    const page = await list({ prefix: ORDERS_PREFIX, cursor, limit: 1000 });
    allBlobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const jsonBlobs = allBlobs.filter((b) => b.pathname.endsWith('.json'));
  const loaded = await Promise.all(jsonBlobs.map((b) => readPrivateJson(b.pathname)));
  return loaded
    .filter(Boolean)
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') || '').trim();

    if (query) {
      const normalizedQuery = query.toLowerCase().replace(/^#/, '');
      const cleanedSearchPhone = normalizedQuery.replace(/[\s-]/g, '');
      const allOrders = await listAllOrders();

      const matched = allOrders.filter((order) => {
        const normalizedId = String(order.id || '')
          .toLowerCase()
          .replace(/^#/, '');
        const normalizedPhone = String(order.customer?.phone || '').replace(/[\s-]/g, '');
        return (
          normalizedId === normalizedQuery ||
          normalizedId.includes(normalizedQuery) ||
          (cleanedSearchPhone.length >= 6 && normalizedPhone.includes(cleanedSearchPhone))
        );
      });

      return jsonResponse({ orders: matched });
    }

    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const orders = await listAllOrders();
    return jsonResponse({ orders });
  } catch (err) {
    console.error('[api/orders GET]', err);
    return jsonResponse({ error: 'Failed to load orders' }, 500);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (
      !body?.customer?.fullName ||
      !body?.customer?.phone ||
      !body?.customer?.address ||
      !Array.isArray(body?.items) ||
      body.items.length === 0
    ) {
      return jsonResponse({ error: 'Invalid order payload' }, 400);
    }

    // Determine next sequential #MA-1001+ Order ID from existing blob keys
    const { blobs } = await list({ prefix: ORDERS_PREFIX, limit: 1000 });
    let maxSeq = 1000;
    for (const blob of blobs) {
      const match = blob.pathname.match(/MA-(\d+)\.json$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    }
    const orderId = `#MA-${maxSeq + 1}`;

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      customer: {
        fullName: String(body.customer.fullName).trim(),
        phone: String(body.customer.phone).trim(),
        email: String(body.customer.email || '').trim(),
        address: String(body.customer.address).trim(),
      },
      deliveryArea: body.deliveryArea === 'outsideDhaka' ? 'outsideDhaka' : 'insideDhaka',
      deliveryFee: Number(body.deliveryFee) || 70,
      paymentMethod: body.paymentMethod === 'BKASH' ? 'BKASH' : 'COD',
      bkashDetails: body.paymentMethod === 'BKASH' ? body.bkashDetails || null : null,
      items: body.items,
      subtotal: Number(body.subtotal) || 0,
      grandTotal: Number(body.grandTotal) || 0,
    };

    const pathname = orderIdToPathname(orderId);
    await put(pathname, JSON.stringify(newOrder), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });

    return jsonResponse({ order: newOrder }, 201);
  } catch (err) {
    console.error('[api/orders POST]', err);
    return jsonResponse({ error: 'Failed to create order' }, 500);
  }
}

export async function PATCH(request) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const body = await request.json();
    const { id, status } = body || {};

    if (!id || !VALID_STATUSES.has(status)) {
      return jsonResponse({ error: 'Invalid order id or status' }, 400);
    }

    const pathname = orderIdToPathname(id);
    const existing = await readPrivateJson(pathname);
    if (!existing) {
      return jsonResponse({ error: 'Order not found' }, 404);
    }

    const updatedOrder = { ...existing, status };
    await put(pathname, JSON.stringify(updatedOrder), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });

    return jsonResponse({ order: updatedOrder });
  } catch (err) {
    console.error('[api/orders PATCH]', err);
    return jsonResponse({ error: 'Failed to update order' }, 500);
  }
}

export async function DELETE(request) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return jsonResponse({ error: 'Missing order id' }, 400);
    }

    const pathname = orderIdToPathname(id);
    await del(pathname);
    return jsonResponse({ deleted: true, id });
  } catch (err) {
    console.error('[api/orders DELETE]', err);
    return jsonResponse({ error: 'Failed to delete order' }, 500);
  }
}
