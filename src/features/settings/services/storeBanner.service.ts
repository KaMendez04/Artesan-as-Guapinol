import { supabase } from "@/lib/supabase"

export async function getStoreBanner(): Promise<string | null> {
  const { data, error } = await supabase.rpc("get_store_banner_url")
  if (error) throw error
  return data as string | null
}

export async function saveStoreBanner(bannerUrl: string | null): Promise<void> {
  const { error } = await supabase.from("StoreSettings").upsert({ id: 1, banner_url: bannerUrl })
  if (error) throw error
}
