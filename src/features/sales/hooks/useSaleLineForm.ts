import { useState } from "react"
import type { SaleLine } from "../services/saleLine.service"
import { useProductPrices } from "./useProductPrice"

export type Payment = "efectivo" | "sinpe" | "fiado"

function initialPayment(line: SaleLine | null): Payment {
  if (line?.oweMoney) return "fiado"
  return line?.sinpe ? "sinpe" : "efectivo"
}

/** Datos del formulario de un artículo vendido (nuevo o existente). */
export function useSaleLineForm(line: SaleLine | null) {
  const [qty, setQtyState] = useState(line?.qty ?? 1)
  const [idCategory, setIdCategory] = useState<number | "">(line?.idCategory ?? "")
  const [chosenPrice, setChosenPrice] = useState<number | null>(line?.unitPrice || null)
  // Solo tiene valor cuando la persona escribe un total distinto al calculado.
  const [customTotal, setCustomTotal] = useState<string | null>(
    line && Number(line.subtotal) !== line.qty * Number(line.unitPrice) ? String(line.subtotal) : null
  )
  const [payment, setPayment] = useState<Payment>(() => initialPayment(line))

  const { data: prices = [], isLoading: loadingPrices } = useProductPrices(idCategory)

  const price = chosenPrice ?? (prices.length === 1 ? prices[0] : null)
  const calculatedTotal = price === null ? null : price * qty
  const total = customTotal !== null ? Number(customTotal) : calculatedTotal
  const canSave = idCategory !== "" && qty > 0 && total !== null && total > 0

  return {
    qty,
    idCategory,
    price,
    prices,
    loadingPrices,
    payment,
    total,
    totalText: customTotal ?? (calculatedTotal === null ? "" : String(calculatedTotal)),
    canSave,
    setPayment,
    setQty: (next: number) => {
      setQtyState(Math.max(1, next))
      if (price !== null) setCustomTotal(null)
    },
    setCategory: (id: number | "") => {
      setIdCategory(id)
      setChosenPrice(null)
      setCustomTotal(null)
    },
    setPrice: (next: number) => {
      setChosenPrice(next)
      setCustomTotal(null)
    },
    setTotal: (text: string) => setCustomTotal(text.replace(/\D/g, "")),
    toPayload: () => ({
      idCategory: Number(idCategory),
      qty,
      unitPrice: price ?? Math.round((total ?? 0) / qty),
      subtotal: total ?? 0,
      oweMoney: payment === "fiado",
      sinpe: payment === "sinpe",
    }),
  }
}
