import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useOfflineStore } from "@/shared/store/useOfflineStore"
import { deleteSale } from "../services/sale.service"

/** Borra la venta con sus artículos, esté en el servidor o esperando internet en el teléfono. */
export function useDeleteSale() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (idSale: string) => {
      const { pendingSales, removeSale } = useOfflineStore.getState()
      if (!pendingSales.some((s) => s.offlineId === idSale)) await deleteSale(idSale)
      removeSale(idSale)
    },
    onSuccess: () => {
      for (const key of ["Sale", "dashboard-stats", "flow-report"]) {
        queryClient.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}
