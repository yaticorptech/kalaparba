// Razorpay: create an order on the server, let Razorpay Checkout collect the
// money in the browser, then check the signature it hands back before
// believing the payment. In test mode no request leaves this machine.
import crypto from 'node:crypto'

const hmac = (secret, text) => crypto.createHmac('sha256', secret).update(text).digest('hex')

const sameHex = (a, b) => {
  const [x, y] = [Buffer.from(String(a)), Buffer.from(String(b))]
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

export function createPayments({ mode, keyId, keySecret, webhookSecret, fetchImpl = fetch }) {
  return {
    mode,
    keyId: mode === 'razorpay' ? keyId : '',

    async createOrder({ amountPaise, receipt, notes }) {
      if (mode !== 'razorpay') {
        return { id: `order_test_${crypto.randomBytes(8).toString('hex')}`, amount: amountPaise, currency: 'INR' }
      }
      const response = await fetchImpl('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error(`Razorpay refused the order (HTTP ${response.status})`)
      return response.json()
    },

    /** True when Razorpay itself signed this order and payment pair. */
    verifyPayment({ orderId, paymentId, signature }) {
      if (mode !== 'razorpay' || !orderId || !paymentId || !signature) return false
      return sameHex(hmac(keySecret, `${orderId}|${paymentId}`), signature)
    },

    /** True when a webhook call really came from Razorpay. `rawBody` must be the untouched request body. */
    verifyWebhook(rawBody, signature) {
      if (mode !== 'razorpay' || !webhookSecret || !signature) return false
      return sameHex(hmac(webhookSecret, rawBody), signature)
    },
  }
}
