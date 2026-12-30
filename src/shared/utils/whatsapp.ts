/** Deja solo números y agrega el 506 cuando es un número local de 8 dígitos. */
export function toWhatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "")
  return digits.length === 8 ? `506${digits}` : digits
}

/** Abre WhatsApp. Sin teléfono, la persona elige a quién mandarlo. */
export function openWhatsapp(text: string, phone?: string | null) {
  const to = phone ? toWhatsappNumber(phone) : ""
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(text)}`, "_blank")
}
