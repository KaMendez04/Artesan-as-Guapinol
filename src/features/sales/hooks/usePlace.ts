import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useOfflineStore } from "@/shared/store/useOfflineStore"
import { deletePlace, getOrCreatePlaceByName, getPlaces, renamePlace } from "../services/place.service"

const placeKeys = {
  all: ["Place"] as const,
  list: () => [...placeKeys.all, "list"] as const,
}

export const placesQuery = () => queryOptions({ queryKey: placeKeys.list(), queryFn: getPlaces })

export function usePlaces() {
  return useQuery(placesQuery())
}

export function useCreatePlace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: getOrCreatePlaceByName,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: placeKeys.all }),
  })
}

export function useRenamePlace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: renamePlace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: placeKeys.all }),
  })
}

export function useDeletePlace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (idPlace: number) => {
      const hasPendingSales = useOfflineStore.getState().pendingSales.some((s) => s.idPlace === idPlace)
      return deletePlace(idPlace, hasPendingSales)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: placeKeys.all }),
  })
}
