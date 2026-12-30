import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getStoreBanner, saveStoreBanner } from "../services/storeBanner.service"

const storeBannerKey = ["store-banner"] as const

/** Si falla (o falta actualizar la base) queda vacío y se usa la portada de siempre. */
export function useStoreBanner() {
  return useQuery({
    queryKey: storeBannerKey,
    queryFn: getStoreBanner,
    staleTime: 1000 * 60 * 10,
    retry: 0,
  })
}

export function useSaveStoreBanner() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveStoreBanner,
    onSuccess: (_, bannerUrl) => queryClient.setQueryData(storeBannerKey, bannerUrl),
  })
}
