import { adminFetch } from 'src/services/http'

export async function getAdminBookingDetail(bookingId) {
  const res = await adminFetch(`/admin/booking/${bookingId}`)
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to load booking detail')
  }
  return data?.data ?? data
}

export async function getAdminSessionTimeline(bookingId) {
  const res = await adminFetch(`/admin/booking/${bookingId}/timeline`)
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to load session timeline')
  }
  return data?.data ?? data
}

async function parseJson(res) {
  const data = await res.json().catch(() => ({}))
  const failed =
    !res.ok ||
    data?.code === 400 ||
    data?.code === 403 ||
    String(data?.status || '').toLowerCase() === 'fail'
  if (failed) {
    throw new Error(data?.error || data?.msg || 'Request failed')
  }
  return data?.data ?? data
}

export async function createAdminRefund({ bookingId, paymentIntentId, reason, refundPercent, destination }) {
  const res = await adminFetch('/transaction/create-refund', {
    method: 'POST',
    body: JSON.stringify({
      booking_id: bookingId,
      payment_intent_id: paymentIntentId || undefined,
      reason,
      refund_percent: refundPercent,
      destination
    })
  })
  return parseJson(res)
}

/** `split` = { refundPercent (0–100), destination ('original' | 'wallet') }; omit for a full refund to the original method. */
export async function cancelAdminBooking(bookingId, reason, split = {}) {
  const res = await adminFetch(`/admin/booking/${bookingId}/cancel`, {
    method: 'POST',
    body: JSON.stringify({
      reason,
      ...(split.refundPercent != null ? { refund_percent: split.refundPercent } : {}),
      ...(split.destination ? { destination: split.destination } : {})
    })
  })
  return parseJson(res)
}

export async function setAdminBookingMediaEngine(bookingId, media, reason) {
  const res = await adminFetch(`/admin/booking/${bookingId}/media-engine`, {
    method: 'PATCH',
    body: JSON.stringify({ media, reason: reason || 'ops media hatch' })
  })
  return parseJson(res)
}

export async function getPaymentIntentDetails(paymentIntentId) {
  const res = await adminFetch('/transaction/get-payment-intent', {
    method: 'POST',
    body: JSON.stringify({ payment_intent_id: paymentIntentId })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.code === 400) return {}
  return data?.data ?? data ?? {}
}
