import { neon } from '@neondatabase/serverless';

let cachedSql = null;
let schemaReadyPromise = null;

export function getSql() {
  if (!cachedSql) {
    const connectionString =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.POSTGRES_URL_NON_POOLING;

    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not configured');
    }
    cachedSql = neon(connectionString);
  }
  return cachedSql;
}

export async function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();

      // Start new sequential IDs at 1101 so there is zero collision with
      // legacy #MA-1001..#MA-1092 orders stored in the earlier Blob store.
      await sql`CREATE SEQUENCE IF NOT EXISTS order_seq START WITH 1101`;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          status TEXT NOT NULL DEFAULT 'Pending',
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL,
          customer_email TEXT NOT NULL DEFAULT '',
          customer_address TEXT NOT NULL,
          delivery_area TEXT NOT NULL DEFAULT 'insideDhaka',
          delivery_fee INTEGER NOT NULL DEFAULT 70,
          payment_method TEXT NOT NULL DEFAULT 'COD',
          bkash_details JSONB,
          items JSONB NOT NULL,
          subtotal INTEGER NOT NULL DEFAULT 0,
          grand_total INTEGER NOT NULL DEFAULT 0
        )
      `;

      await sql`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders (customer_phone)`;

      await sql`
        CREATE TABLE IF NOT EXISTS store_catalog (
          key TEXT PRIMARY KEY,
          products JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      // Reset cached promise so a subsequent request can retry cleanly
      schemaReadyPromise = null;
      throw err;
    });
  }

  return schemaReadyPromise;
}

export function mapOrderRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at || new Date().toISOString()),
    status: row.status || 'Pending',
    customer: {
      fullName: row.customer_name || '',
      phone: row.customer_phone || '',
      email: row.customer_email || '',
      address: row.customer_address || '',
    },
    deliveryArea: row.delivery_area === 'outsideDhaka' ? 'outsideDhaka' : 'insideDhaka',
    deliveryFee: Number(row.delivery_fee) || 70,
    paymentMethod: row.payment_method === 'BKASH' ? 'BKASH' : 'COD',
    bkashDetails: row.bkash_details || null,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal) || 0,
    grandTotal: Number(row.grand_total) || 0,
  };
}
