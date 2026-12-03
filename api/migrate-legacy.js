import { list, get } from '@vercel/blob';
import { ensureSchema, getSql } from './_db.js';

const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1050';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

/**
 * Admin-only one-click recovery endpoint to import legacy orders from the
 * earlier Vercel Blob store into Neon PostgreSQL once the Blob store resets
 * or is unlocked. Idempotent via ON CONFLICT (id) DO NOTHING.
 */
export async function POST(request) {
  const pin = (request.headers.get('x-admin-pin') || '').trim();
  if (pin !== ADMIN_PIN) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    await ensureSchema();
    const sql = getSql();

    const allBlobs = [];
    let cursor;
    do {
      const page = await list({ prefix: 'orders/', cursor, limit: 1000 });
      allBlobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    const jsonBlobs = allBlobs.filter((b) => b.pathname.endsWith('.json'));
    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (const blob of jsonBlobs) {
      try {
        const res = await get(blob.pathname, { access: 'private', useCache: false });
        if (!res || res.statusCode !== 200 || !res.stream) {
          failed++;
          continue;
        }
        const order = JSON.parse(await new Response(res.stream).text());
        if (!order?.id || !order?.customer?.phone) {
          skipped++;
          continue;
        }

        const result = await sql`
          INSERT INTO orders (
            id,
            created_at,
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
            ${String(order.id)},
            ${order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString()}::timestamptz,
            ${order.status || 'Pending'},
            ${String(order.customer.fullName || '')},
            ${String(order.customer.phone || '')},
            ${String(order.customer.email || '')},
            ${String(order.customer.address || '')},
            ${order.deliveryArea === 'outsideDhaka' ? 'outsideDhaka' : 'insideDhaka'},
            ${Math.round(Number(order.deliveryFee) || 70)},
            ${order.paymentMethod === 'BKASH' ? 'BKASH' : 'COD'},
            ${order.bkashDetails ? JSON.stringify(order.bkashDetails) : null}::jsonb,
            ${JSON.stringify(Array.isArray(order.items) ? order.items : [])}::jsonb,
            ${Math.round(Number(order.subtotal) || 0)},
            ${Math.round(Number(order.grandTotal) || 0)}
          )
          ON CONFLICT (id) DO NOTHING
          RETURNING id
        `;

        if (result.length > 0) imported++;
        else skipped++;
      } catch {
        failed++;
      }
    }

    return jsonResponse({
      totalFound: jsonBlobs.length,
      imported,
      skipped,
      failed,
    });
  } catch (err) {
    console.error('[api/migrate-legacy POST]', err);
    return jsonResponse(
      {
        error: err?.message || 'Legacy Blob store is currently unavailable',
        hint: 'If Blob store is suspended on Hobby plan, retry after reset or unlock.',
      },
      503
    );
  }
}

/**
 * Admin-only idempotent JSON bulk import into Neon PostgreSQL (e.g. restoring
 * orders from an exported CSV backup). Uses ON CONFLICT (id) DO NOTHING so
 * existing orders are never duplicated or overwritten.
 */
export async function PUT(request) {
  const pin = (request.headers.get('x-admin-pin') || '').trim();
  if (pin !== ADMIN_PIN) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const body = await request.json();
    const listToImport = Array.isArray(body?.orders) ? body.orders : [];
    if (listToImport.length === 0) {
      return jsonResponse({ error: 'No orders provided' }, 400);
    }

    await ensureSchema();
    const sql = getSql();

    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (const order of listToImport) {
      try {
        if (!order?.id || !order?.customer?.phone) {
          skipped++;
          continue;
        }

        const result = await sql`
          INSERT INTO orders (
            id,
            created_at,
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
            ${String(order.id)},
            ${order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString()}::timestamptz,
            ${order.status || 'Pending'},
            ${String(order.customer.fullName || '')},
            ${String(order.customer.phone || '')},
            ${String(order.customer.email || '')},
            ${String(order.customer.address || '')},
            ${order.deliveryArea === 'outsideDhaka' ? 'outsideDhaka' : 'insideDhaka'},
            ${Math.round(Number(order.deliveryFee) || 70)},
            ${order.paymentMethod === 'BKASH' ? 'BKASH' : 'COD'},
            ${order.bkashDetails ? JSON.stringify(order.bkashDetails) : null}::jsonb,
            ${JSON.stringify(Array.isArray(order.items) ? order.items : [])}::jsonb,
            ${Math.round(Number(order.subtotal) || 0)},
            ${Math.round(Number(order.grandTotal) || 0)}
          )
          ON CONFLICT (id) DO NOTHING
          RETURNING id
        `;

        if (result.length > 0) imported++;
        else skipped++;
      } catch (rowErr) {
        console.error('[api/migrate-legacy PUT row]', order?.id, rowErr);
        failed++;
      }
    }

    return jsonResponse({
      totalProvided: listToImport.length,
      imported,
      skipped,
      failed,
    });
  } catch (err) {
    console.error('[api/migrate-legacy PUT]', err);
    return jsonResponse({ error: err?.message || 'Bulk import failed' }, 503);
  }
}
