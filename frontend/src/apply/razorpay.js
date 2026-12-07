// Opens Razorpay Checkout for an order the server created.

const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'
let loading

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.onload = resolve
    script.onerror = () => {
      loading = undefined
      script.remove()
      reject(new Error('checkout_unavailable'))
    }
    document.head.append(script)
  })
  return loading
}

/**
 * Resolves with Razorpay's signed response once the artist has paid.
 * Rejects with Error('dismissed') if they close the payment window.
 */
export async function payWithRazorpay(order, { name, description }) {
  // The page hides its address from other sites (Google Drive images need
  // that), but Razorpay checks which website a payment comes from. Show the
  // address while the payment window is open, then hide it again.
  const meta = document.querySelector('meta[name="referrer"]')
  const hidden = meta?.content
  if (meta) meta.content = 'strict-origin-when-cross-origin'
  const restore = () => {
    if (meta) meta.content = hidden
  }

  try {
    await loadCheckout()
    return await new Promise((resolve, reject) => {
      const checkout = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name,
        description,
        prefill: order.prefill,
        theme: { color: '#0e0b26' },
        handler: resolve,
        modal: { ondismiss: () => reject(new Error('dismissed')) },
      })
      checkout.open()
    })
  } finally {
    restore()
  }
}
