import { supabase } from "@/lib/supabase"

export async function getStorePhone(): Promise<string | null> {
  const { data, error } = await supabase.rpc("get_store_whatsapp_phone")
  if (error) throw error
  return data as string | null
}

export async function saveStorePhone(phone: string): Promise<void> {
  const { error } = await supabase.from("StoreSettings").upsert({ id: 1, whatsapp_phone: phone })
  if (error) throw error
}
