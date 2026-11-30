import { put, get } from '@vercel/blob';

const ADMIN_PIN = process.env.ADMIN_PIN || 'admin1050';
const CATALOG_PATH = 'catalog/products.json';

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

export async function GET() {
  try {
    const result = await get(CATALOG_PATH, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return jsonResponse({ products: null });
    }
    const text = await new Response(result.stream).text();
    const products = JSON.parse(text);
    return jsonResponse({ products: Array.isArray(products) ? products : null });
  } catch {
    return jsonResponse({ products: null });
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

    await put(CATALOG_PATH, JSON.stringify(body.products), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });

    return jsonResponse({ products: body.products });
  } catch (err) {
    console.error('[api/products PUT]', err);
    return jsonResponse({ error: 'Failed to save products' }, 500);
  }
}
