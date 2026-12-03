import { ensureSchema, getSql, mapOrderRow } from './_db.js';

const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1050';
const VALID_STATUSES = new Set(['Pending', 'Confirmed', 'Shipped', 'Delivered']);

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      ...extraHeaders,
    },
  });
}

function isAuthorizedAdmin(request) {
  const pin = request.headers.get('x-admin-pin') || '';
  return pin.trim() === ADMIN_PIN;
}

function normalizeOrderId(rawId) {
  const clean = String(rawId || '').trim();
  if (!clean) return '';
  return clean.startsWith('#') ? clean : `#${clean}`;
}

export async function GET(request) {
  try {
    await ensureSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') || '').trim();

    if (query) {
      const normalizedQuery = query.toLowerCase().replace(/^#/, '');
      const cleanedDigits = normalizedQuery.replace(/[^0-9]/g, '');
      const idPattern = `%${normalizedQuery}%`;

      let rows;
      if (cleanedDigits.length >= 6) {
        const phonePattern = `%${cleanedDigits}%`;
        rows = await sql`
          SELECT * FROM orders
          WHERE LOWER(REPLACE(id, '#', '')) LIKE ${idPattern}
             OR REGEXP_REPLACE(customer_phone, '[^0-9]', '', 'g') LIKE ${phonePattern}
          ORDER BY created_at DESC
          LIMIT 25
        `;
      } else {
        rows = await sql`
          SELECT * FROM orders
          WHERE LOWER(REPLACE(id, '#', '')) LIKE ${idPattern}
          ORDER BY created_at DESC
          LIMIT 25
        `;
      }

      return jsonResponse({ orders: rows.map(mapOrderRow) });
    }

    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const rows = await sql`
      SELECT * FROM orders
      ORDER BY created_at DESC
      LIMIT 2000
    `;

    return jsonResponse({ orders: rows.map(mapOrderRow), database: 'neon-postgres' });
  } catch (err) {
    console.error('[api/orders GET]', err);
    return jsonResponse(
      { error: 'Database temporarily unavailable. Please try again.', code: 'DB_UNAVAILABLE' },
      503
    );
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

    await ensureSchema();
    const sql = getSql();

    const seqRows = await sql`SELECT nextval('order_seq') AS seq`;
    const nextSeq = Number(seqRows?.[0]?.seq) || Date.now();
    const orderId = `#MA-${nextSeq}`;

    const fullName = String(body.customer.fullName).trim();
    const phone = String(body.customer.phone).trim();
    const email = String(body.customer.email || '').trim();
    const address = String(body.customer.address).trim();
    const deliveryArea = body.deliveryArea === 'outsideDhaka' ? 'outsideDhaka' : 'insideDhaka';
    const deliveryFee = Math.round(Number(body.deliveryFee) || 70);
    const paymentMethod = body.paymentMethod === 'BKASH' ? 'BKASH' : 'COD';
    const bkashDetails = paymentMethod === 'BKASH' ? body.bkashDetails || null : null;
    const subtotal = Math.round(Number(body.subtotal) || 0);
    const grandTotal = Math.round(Number(body.grandTotal) || 0);

    const inserted = await sql`
      INSERT INTO orders (
        id,
        status,
        customer_name,
        customer_phone,
        customer_email,
        customer_address,
        delivery_area,
        delivery_fee,
        payment_method,
        bkash_details,
        items,
        subtotal,
        grand_total
      )
      VALUES (
        ${orderId},
        'Pending',
        ${fullName},
        ${phone},
        ${email},
        ${address},
        ${deliveryArea},
        ${deliveryFee},
        ${paymentMethod},
        ${bkashDetails ? JSON.stringify(bkashDetails) : null}::jsonb,
        ${JSON.stringify(body.items)}::jsonb,
        ${subtotal},
        ${grandTotal}
      )
      RETURNING *
    `;

    const newOrder = mapOrderRow(inserted[0]);
    return jsonResponse({ order: newOrder }, 201);
  } catch (err) {
    console.error('[api/orders POST]', err);
    return jsonResponse(
      { error: 'Failed to save order to cloud database', code: 'DB_WRITE_FAILED' },
      503
    );
  }
}

export async function PATCH(request) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const body = await request.json();
    const orderId = normalizeOrderId(body?.id);
    const status = body?.status;

    if (!orderId || !VALID_STATUSES.has(status)) {
      return jsonResponse({ error: 'Invalid order id or status' }, 400);
    }

    await ensureSchema();
    const sql = getSql();

    const updated = await sql`
      UPDATE orders
      SET status = ${status}
      WHERE id = ${orderId}
      RETURNING *
    `;

    if (!updated || updated.length === 0) {
      return jsonResponse({ error: 'Order not found' }, 404);
    }

    return jsonResponse({ order: mapOrderRow(updated[0]) });
  } catch (err) {
    console.error('[api/orders PATCH]', err);
    return jsonResponse({ error: 'Failed to update order status' }, 503);
  }
}

export async function DELETE(request) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const url = new URL(request.url);
    const orderId = normalizeOrderId(url.searchParams.get('id'));
    if (!orderId) {
      return jsonResponse({ error: 'Missing order id' }, 400);
    }

    await ensureSchema();
    const sql = getSql();

    await sql`DELETE FROM orders WHERE id = ${orderId}`;
    return jsonResponse({ deleted: true, id: orderId });
  } catch (err) {
    console.error('[api/orders DELETE]', err);
    return jsonResponse({ error: 'Failed to delete order' }, 503);
  }
}
