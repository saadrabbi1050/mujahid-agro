/**
 * ============================================================================
 * MujahidAgro Email Notification Service (`src/services/email.js`)
 * ============================================================================
 * Triggered automatically whenever a customer completes checkout.
 * In development / static preview, this logs a formatted invoice dispatch
 * record to the console and stores an audit log in `localStorage`.
 *
 * PRODUCTION OPTION A — EmailJS (Zero Backend, Ideal for Hostinger Static):
 * 1. Create a free account at https://www.emailjs.com/
 * 2. Install: `npm install @emailjs/browser`
 * 3. Add to `.env`:
 *      VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
 *      VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
 *      VITE_EMAILJS_PUBLIC_KEY=your_public_key
 * 4. Uncomment the EmailJS block inside `sendOrderConfirmationEmail`.
 *
 * PRODUCTION OPTION B — Resend API (Via Serverless / Edge Function):
 * 1. Add `RESEND_API_KEY` on your serverless endpoint (never expose secret
 *    API keys directly in frontend bundles).
 * 2. Uncomment the `fetch('/api/send-order-email', ...)` block below.
 * ============================================================================
 */

const EMAIL_LOG_KEY = 'mujahid_agro_email_logs_v1';

export async function sendOrderConfirmationEmail(order) {
  if (!order.customer?.email) {
    return {
      success: true,
      skipped: true,
      reason: 'optional-email-not-provided',
      orderId: order.id,
    };
  }

  const itemsSummary = order.items
    .map(
      (item) =>
        `${item.nameEn} (${item.variationLabel}) x${item.quantity} = ৳${item.price * item.quantity}`
    )
    .join('\n');

  const emailPayload = {
    to_email: order.customer.email,
    to_name: order.customer.fullName,
    order_id: order.id,
    phone: order.customer.phone,
    address: order.customer.address,
    delivery_area:
      order.deliveryArea === 'insideDhaka' ? 'Inside Dhaka (৳70)' : 'Outside Dhaka (৳130)',
    payment_method:
      order.paymentMethod === 'BKASH'
        ? `bKash Manual (TrxID: ${order.bkashDetails?.trxId || 'N/A'})`
        : 'Cash on Delivery',
    items_summary: itemsSummary,
    subtotal: `৳${order.subtotal}`,
    delivery_fee: `৳${order.deliveryFee}`,
    grand_total: `৳${order.grandTotal}`,
    sent_at: new Date().toISOString(),
  };

  /*
   * --- PRODUCTION OPTION A: EmailJS ---
   * import emailjs from '@emailjs/browser';
   * await emailjs.send(
   *   import.meta.env.VITE_EMAILJS_SERVICE_ID,
   *   import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
   *   emailPayload,
   *   import.meta.env.VITE_EMAILJS_PUBLIC_KEY
   * );
   */

  /*
   * --- PRODUCTION OPTION B: Resend API (via your backend / edge endpoint) ---
   * await fetch('https://your-api-domain.com/api/send-order-email', {
   *   method: 'POST',
   *   headers: { 'Content-Type': 'application/json' },
   *   body: JSON.stringify(emailPayload),
   * });
   */

  // Local audit log for testing & verification
  try {
    const existingLogs = JSON.parse(localStorage.getItem(EMAIL_LOG_KEY) || '[]');
    localStorage.setItem(
      EMAIL_LOG_KEY,
      JSON.stringify([emailPayload, ...existingLogs].slice(0, 50))
    );
  } catch {
    // Ignore storage errors for optional email audit log
  }

  console.info('[MujahidAgro Email Service] Order invoice dispatched:', emailPayload);

  return {
    success: true,
    provider: 'local-preview',
    recipient: order.customer.email,
    orderId: order.id,
  };
}
