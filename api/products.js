import { ensureSchema, getSql } from './_db.js';

const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1050';
const CATALOG_KEY = 'default';

function jsonResponse(data, status = 200, cacheControl = 'no-store, max-age=0') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    },
  });
}

function isAuthorizedAdmin(request) {
  const pin = request.headers.get('x-admin-pin') || '';
  return pin.trim() === ADMIN_PIN;
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const bypassCache = url.searchParams.get('fresh') === '1';

    await ensureSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT products FROM store_catalog
      WHERE key = ${CATALOG_KEY}
      LIMIT 1
    `;

    const products = rows?.[0]?.products;
    // Cache at Vercel Edge CDN for 5 min (stale-while-revalidate 1 hr) so high
    // ad traffic serves straight from CDN edge with almost zero DB compute usage.
    const cacheHeader = bypassCache
      ? 'no-store, max-age=0'
      : 'public, max-age=30, s-maxage=300, stale-while-revalidate=3600';

    return jsonResponse(
      { products: Array.isArray(products) && products.length > 0 ? products : null },
      200,
      cacheHeader
    );
  } catch (err) {
    console.error('[api/products GET]', err);
    return jsonResponse({ products: null, degraded: true }, 200, 'no-store, max-age=0');
  }
}

export async function PUT(request) {
  try {
    if (!isAuthorizedAdmin(request)) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const body = await request.json();
    if (!Array.isArray(body?.products)) {
      return jsonResponse({ error: 'Invalid products payload' }, 400);
    }

    await ensureSchema();
    const sql = getSql();

    await sql`
      INSERT INTO store_catalog (key, products, updated_at)
      VALUES (${CATALOG_KEY}, ${JSON.stringify(body.products)}::jsonb, NOW())
      ON CONFLICT (key)
      DO UPDATE SET products = EXCLUDED.products, updated_at = NOW()
    `;

    return jsonResponse({ products: body.products });
  } catch (err) {
    console.error('[api/products PUT]', err);
    return jsonResponse({ error: 'Failed to save products' }, 503);
  }
}
