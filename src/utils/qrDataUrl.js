import qrcode from 'qrcode-generator'

/**
 * Draw a QR code in the browser. The authenticator link contains the TOTP secret, so it must never
 * be sent to a QR image service.
 */
export function qrDataUrl(text) {
  if (!text) return ''
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()

  return qr.createDataURL(4, 8)
}
