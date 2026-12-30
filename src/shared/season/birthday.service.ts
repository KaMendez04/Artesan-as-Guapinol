import { supabase } from "@/lib/supabase"
import type { Birthday } from "./seasons"

/** El cumpleaños va guardado en la cuenta (el correo) de cada persona. Se lee sin internet. */
export async function getBirthday(): Promise<Birthday> {
  const { data } = await supabase.auth.getSession()
  const info = data.session?.user.user_metadata
  return { day: info?.birthday ?? null, name: info?.full_name ?? null }
}

export async function saveBirthday(day: string | null): Promise<void> {
  const { error } = await supabase.auth.updateUser({ data: { birthday: day } })
  if (error) throw error
}
