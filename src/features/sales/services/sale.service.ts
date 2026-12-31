import { supabase } from "@/lib/supabase"
import { asUtc } from "@/shared/utils/dbDate"

export type Sale = {
  idSale: string
  subtotal: number
  dateSale: string
  oweMoney: boolean
  idPlace: number
}

const toSale = (row: Sale): Sale => ({ ...row, dateSale: asUtc(row.dateSale) })

export async function getAllSales(): Promise<Sale[]> {
  const { data, error } = await supabase
    .from("Sale")
    .select("idSale, subtotal, dateSale, oweMoney, idPlace")
    .order("dateSale", { ascending: false })

  if (error) throw error
  return ((data ?? []) as Sale[]).map(toSale)
}

export async function getSaleById(idSale: string): Promise<Sale | null> {
  const { data, error } = await supabase
    .from("Sale")
    .select("idSale, subtotal, dateSale, oweMoney, idPlace")
    .eq("idSale", idSale)
    .maybeSingle()

  if (error) throw error
  return data ? toSale(data as Sale) : null
}

/** El id lo pone el teléfono: si se reintenta una venta que sí había llegado, no se repite. */
export async function createSale(
  payload: { idSale: string; idPlace: number; dateSale: Date },
  signal: AbortSignal
): Promise<Sale> {
  const { data, error } = await supabase
    .from("Sale")
    .insert({
      idSale: payload.idSale,
      idPlace: payload.idPlace,
      dateSale: payload.dateSale.toISOString(),
      subtotal: 0,
      oweMoney: false,
    })
    .select("idSale, subtotal, dateSale, oweMoney, idPlace")
    .abortSignal(signal)
    .single()

  if (error?.code === "23505") {
    const existing = await getSaleById(payload.idSale)
    if (existing) return existing
  }
  if (error) throw error
  return toSale(data as Sale)
}

/** Para las que quedaron pendientes: si ya había llegado al servidor, no la repite. */
export async function sendPendingSale(payload: Parameters<typeof createSale>[0], signal: AbortSignal): Promise<Sale> {
  return (await getSaleById(payload.idSale)) ?? createSale(payload, signal)
}

export async function updateSale(payload: {
  idSale: string
  idPlace?: number
  dateSale?: Date
  oweMoney?: boolean
  subtotal?: number
}): Promise<void> {
  const update: any = {}
  if (payload.idPlace !== undefined) update.idPlace = payload.idPlace
  if (payload.dateSale !== undefined) update.dateSale = payload.dateSale.toISOString()
  if (payload.oweMoney !== undefined) update.oweMoney = payload.oweMoney
  if (payload.subtotal !== undefined) update.subtotal = payload.subtotal

  const { error } = await supabase.from("Sale").update(update).eq("idSale", payload.idSale)
  if (error) throw error
}

async function deleteSaleRow(idSale: string) {
  const { data, error } = await supabase.from("Sale").delete().eq("idSale", idSale).select("idSale")
  if (error) throw error
  if (data.length === 0) throw new Error("No se borró: la venta ya no existe o falta permiso.")
}

/**
 * Primero se intenta borrar la venta: si no hay permiso, falla antes de tocar los artículos.
 * 23503 = la base pide quitar antes los artículos.
 */
export async function deleteSale(idSale: string): Promise<void> {
  try {
    await deleteSaleRow(idSale)
  } catch (error) {
    if ((error as { code?: string }).code !== "23503") throw error
    const { error: linesError } = await supabase.from("SaleLine").delete().eq("idSale", idSale)
    if (linesError) throw linesError
    await deleteSaleRow(idSale)
  }
}
