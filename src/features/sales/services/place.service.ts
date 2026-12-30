import { supabase } from "@/lib/supabase"

/** `activo` llega solo cuando ya se ejecutó docs/sql/2026-12-30-mejoras.sql */
export type Place = { idPlace: number; name: string; activo?: boolean }

export const isPlaceVisible = (place: Place) => place.activo !== false

/** Todos, incluidos los ocultos: las ventas viejas necesitan su nombre. */
export async function getPlaces(): Promise<Place[]> {
  const { data, error } = await supabase
    .from("Place")
    .select("*")
    .order("name", { ascending: true })

  if (error) throw error
  return (data ?? []) as Place[]
}

export async function getOrCreatePlaceByName(nameRaw: string): Promise<Place> {
  const name = nameRaw.trim()
  if (!name) throw new Error("Nombre de lugar requerido")

  const { data: found, error: findErr } = await supabase
    .from("Place")
    .select("*")
    .eq("name", name)
    .limit(1)

  if (findErr) throw findErr
  const existing = found?.[0] as Place | undefined
  if (existing && isPlaceVisible(existing)) return existing
  if (existing) return setPlaceActive(existing.idPlace, true)

  const { data: created, error: createErr } = await supabase
    .from("Place")
    .insert({ name })
    .select("*")
    .single()

  if (createErr) throw createErr
  return created as Place
}

async function setPlaceActive(idPlace: number, activo: boolean): Promise<Place> {
  const { data, error } = await supabase
    .from("Place")
    .update({ activo })
    .eq("idPlace", idPlace)
    .select("*")
    .single()

  if (error) throw error
  return data as Place
}

export async function renamePlace({ idPlace, name }: { idPlace: number; name: string }): Promise<Place> {
  const { data, error } = await supabase
    .from("Place")
    .update({ name })
    .eq("idPlace", idPlace)
    .select("*")
    .single()

  if (error) throw error
  return data as Place
}

/**
 * Borra un lugar. Si tiene ventas (o `keepHistory`), solo lo oculta de las listas
 * para no dañar el historial.
 */
export async function deletePlace(idPlace: number, keepHistory = false): Promise<"deleted" | "hidden"> {
  const { data: sales, error: salesErr } = await supabase
    .from("Sale")
    .select("idSale")
    .eq("idPlace", idPlace)
    .limit(1)
  if (salesErr) throw salesErr

  if (!keepHistory && sales.length === 0) {
    const { data, error } = await supabase.from("Place").delete().eq("idPlace", idPlace).select("idPlace")
    if (!error && data.length > 0) return "deleted"
    // 23503: alguien registró una venta ahí justo ahora. Se oculta.
    if (error && error.code !== "23503") throw error
    if (!error) throw new Error("No tenés permiso para borrar lugares.")
  }

  await setPlaceActive(idPlace, false)
  return "hidden"
}
