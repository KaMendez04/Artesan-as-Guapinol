import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import {
  deleteSaleLine,
  insertSaleLine,
  listSaleLines,
  updateSaleLine,
} from "../services/saleLine.service"
import { recomputeSaleSubtotalFromLines } from "../services/saleTotals.service"
import { useNetwork } from "@/shared/hooks/useNetwork"
import { isConnectionError, withTimeout } from "@/shared/utils/connection"
import { useOfflineStore } from "@/shared/store/useOfflineStore"
import { sileo } from "sileo"
import { useMemo } from "react"

/** Refresca los artículos y, cuando el total ya se recalculó, la lista de ventas. */
function refreshAfterChange(qc: QueryClient, idSale: string) {
  qc.invalidateQueries({ queryKey: ["SaleLine", idSale] })
  recomputeSaleSubtotalFromLines(idSale)
    .catch(() => useOfflineStore.getState().addPendingTotal(idSale))
    .finally(() => qc.invalidateQueries({ queryKey: ["Sale"] }))
}

export function useSaleLines(idSale: string) {
  const { pendingSaleLines, pendingSales } = useOfflineStore()

  const query = useQuery({
    queryKey: ["SaleLine", idSale],
    queryFn: () => listSaleLines(idSale),
    enabled: !!idSale && !pendingSales.some((s: any) => s.offlineId === idSale),
  })

  const mergedLines = useMemo(() => {
    const remote = query.data ?? []
    // Merge pending lines for this sale
    const local = pendingSaleLines.filter(l => l.offlineId === idSale).map((l, i) => ({
      idSaleLine: -(i + 1), // Negative temp ID
      idSale: l.offlineId,
      idCategory: l.idCategory,
      qty: l.qty,
      unitPrice: l.unitPrice,
      subtotal: l.subtotal,
      oweMoney: l.oweMoney,
      sinpe: l.sinpe,
      created_at: l.created_at ?? new Date().toISOString(),
      isOffline: true
    }))
    return [...local, ...remote]
  }, [query.data, pendingSaleLines, idSale])

  return {
    ...query,
    data: mergedLines
  }
}

export function useInsertSaleLine(idSale: string) {
  const qc = useQueryClient()
  const { isOnline } = useNetwork()
  const { addPendingSaleLine } = useOfflineStore()

  return useMutation({
    mutationFn: async (payload: {
      idSale: string
      idCategory: number
      qty: number
      unitPrice: number
      subtotal: number
      oweMoney: boolean
      sinpe: boolean
    }) => {
      const { pendingSales } = useOfflineStore.getState()
      const isOfflineSale = pendingSales.some(s => s.offlineId === idSale)

      const line = { ...payload, created_at: new Date().toISOString() }

      const saveOnPhone = () => {
        addPendingSaleLine({ offlineId: idSale, ...line })
        sileo.info({ title: 'Artículo guardado en el teléfono', description: 'Se envía solo cuando haya internet.' })
      }

      if (!isOnline || isOfflineSale) return saveOnPhone()
      try {
        await withTimeout((signal) => insertSaleLine(line, signal))
      } catch (error) {
        if (!isConnectionError(error)) throw error
        saveOnPhone()
      }
    },
    onSuccess: () => {
      const { pendingSales } = useOfflineStore.getState()
      const isOfflineSale = pendingSales.some(s => s.offlineId === idSale)

      if (isOnline && !isOfflineSale) {
        refreshAfterChange(qc, idSale)
      } else {
        // For offline, we only need to refresh the local view of lines
        qc.invalidateQueries({ queryKey: ["SaleLine", idSale] })
      }
    },
  })
}

export function useUpdateSaleLine(idSale: string) {
  const qc = useQueryClient()
  const { isOnline } = useNetwork()
  return useMutation({
    mutationFn: updateSaleLine,
    onSuccess: () => {
      const { pendingSales } = useOfflineStore.getState()
      const isOfflineSale = pendingSales.some(s => s.offlineId === idSale)

      if (isOnline && !isOfflineSale) {
        refreshAfterChange(qc, idSale)
      } else {
        qc.invalidateQueries({ queryKey: ["SaleLine", idSale] })
      }
    },
  })
}

export function useDeleteSaleLine(idSale: string) {
  const qc = useQueryClient()
  const { isOnline } = useNetwork()
  return useMutation({
    mutationFn: deleteSaleLine,
    onSuccess: () => {
      const { pendingSales } = useOfflineStore.getState()
      const isOfflineSale = pendingSales.some(s => s.offlineId === idSale)

      if (isOnline && !isOfflineSale) {
        refreshAfterChange(qc, idSale)
      } else {
        qc.invalidateQueries({ queryKey: ["SaleLine", idSale] })
      }
    },
  })
}