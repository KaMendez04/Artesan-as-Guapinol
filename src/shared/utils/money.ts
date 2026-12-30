/** Lleva un espacio finito tras el ₡ para que no se pegue al número. ₡ 12 500 — sin decimales, como se usa en la calle. */
export function formatColones(amount: number | null | undefined) {
  return `₡\u202f${Math.round(Number(amount ?? 0)).toLocaleString("es-CR")}`
}
