import { supabase } from "@/lib/supabase"
import { fetchAll } from "@/shared/utils/fetchAll"

export type SaleLine = {
  idSaleLine: number
  idSale: string
  idCategory: number
  qty: number
  unitPrice: number
  subtotal: number
  oweMoney: boolean
  sinpe: boolean
  created_at: string
}

export async function listSaleLines(idSale: string): Promise<SaleLine[]> {
  const { data, error } = await supabase
    .from("SaleLine")
    .select("idSaleLine, idSale, idCategory, qty, unitPrice, subtotal, oweMoney, sinpe, created_at")
    .eq("idSale", idSale)
    .order("created_at", { ascending: true })

  if (error) throw error
  return (data ?? []) as SaleLine[]
}

/** Muchos ids juntos hacen la dirección demasiado larga: se piden por grupos. */
const SALES_PER_REQUEST = 50

export async function fetchLinesOfSales(saleIds: string[]) {
  const groups: string[][] = []
  for (let i = 0; i < saleIds.length; i += SALES_PER_REQUEST) groups.push(saleIds.slice(i, i + SALES_PER_REQUEST))

  const results = await Promise.all(
    groups.map((ids) =>
      fetchAll((from, to) =>
        supabase
          .from("SaleLine")
          .select("idCategory, qty, subtotal")
          .in("idSale", ids)
          .order("idSaleLine")
          .range(from, to)
      )
    )
  )
  return results.flat()
}

export type NewSaleLine = {
  idSale: string
  idCategory: number
  qty: number
  unitPrice: number
  subtotal: number
  oweMoney: boolean
  sinpe: boolean
  /** Hora exacta en que se anotó en el teléfono; también sirve para reconocerlo si se reintenta. */
  created_at?: string
}

export async function insertSaleLine(payload: NewSaleLine, signal: AbortSignal): Promise<void> {
  const { error } = await supabase.from("SaleLine").insert(payload).abortSignal(signal)
  if (error) throw error
}

/** Para los que quedaron pendientes: si ya había llegado al servidor, no lo repite. */
export async function sendPendingSaleLine(payload: NewSaleLine, signal: AbortSignal): Promise<void> {
  if (payload.created_at) {
    const { data, error } = await supabase
      .from("SaleLine")
      .select("idSaleLine")
      .eq("idSale", payload.idSale)
      .eq("created_at", payload.created_at)
      .abortSignal(signal)
      .limit(1)
    if (error) throw error
    if (data.length > 0) return
  }
  await insertSaleLine(payload, signal)
}

export async function updateSaleLine(payload: {
  idSaleLine: number
  qty?: number
  unitPrice?: number
  subtotal?: number
  oweMoney?: boolean
  sinpe?: boolean
  idCategory?: number
}): Promise<void> {
  const { idSaleLine, ...rest } = payload
  const { error } = await supabase.from("SaleLine").update(rest).eq("idSaleLine", idSaleLine)
  if (error) throw error
}

export async function deleteSaleLine(idSaleLine: number): Promise<void> {
  const { error } = await supabase.from("SaleLine").delete().eq("idSaleLine", idSaleLine)
  if (error) throw error
}