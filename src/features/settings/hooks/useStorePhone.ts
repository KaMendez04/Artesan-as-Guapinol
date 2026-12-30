import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getStorePhone, saveStorePhone } from "../services/storePhone.service"

const FALLBACK_PHONE = "+50684131678"
const storePhoneKey = ["store-phone"] as const

export function useStorePhone() {
  return useQuery({
    queryKey: storePhoneKey,
    queryFn: getStorePhone,
    staleTime: 1000 * 60 * 10,
    retry: 0,
  })
}

export function useSaveStorePhone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveStorePhone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: storePhoneKey }),
  })
}

export function formatWhatsappPhone(rawPhone: string | null | undefined): string {
  if (!rawPhone) return FALLBACK_PHONE
  if (rawPhone.startsWith("+")) return rawPhone
  if (rawPhone.startsWith("506")) return `+${rawPhone}`
  return `+506${rawPhone}`
}
