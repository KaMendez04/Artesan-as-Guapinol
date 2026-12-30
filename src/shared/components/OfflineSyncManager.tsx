import { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { insertSaleLine } from "@/features/sales/services/saleLine.service"
import { createSale } from "@/features/sales/services/sale.service"
import { recomputeSaleSubtotalFromLines } from "@/features/sales/services/saleTotals.service"
import { SyncModal } from "@/shared/components/SyncModal"
import { useNetwork } from "@/shared/hooks/useNetwork"
import { useOfflineStore } from "@/shared/store/useOfflineStore"

/** Evita que dos envíos a la vez dupliquen ventas. */
let syncing = false

async function syncPending() {
  // 1) Ventas. Apenas se crea una, sale de pendientes: si algo falla después, no se repite.
  for (const sale of useOfflineStore.getState().pendingSales) {
    try {
      const created = await createSale({ idPlace: sale.idPlace, dateSale: new Date(sale.dateSale) })
      useOfflineStore.getState().markSaleSynced(sale.offlineId, created.idSale)
    } catch (error) {
      console.error("Error al enviar una venta pendiente:", error)
    }
  }

  // 2) Artículos cuya venta ya existe en el servidor.
  const { pendingSales, pendingSaleLines } = useOfflineStore.getState()
  const waiting = new Set(pendingSales.map((s) => s.offlineId))
  const updatedSales = new Set<string>()

  for (const line of pendingSaleLines.filter((l) => !waiting.has(l.offlineId))) {
    try {
      await insertSaleLine({
        idSale: line.offlineId,
        idCategory: line.idCategory,
        qty: line.qty,
        unitPrice: line.unitPrice,
        subtotal: line.subtotal,
        oweMoney: line.oweMoney,
        sinpe: line.sinpe,
      })
      useOfflineStore.getState().removePendingSaleLine(line)
      updatedSales.add(line.offlineId)
    } catch (error) {
      console.error("Error al enviar un artículo pendiente:", error)
    }
  }

  // 3) Totales de las ventas que cambiaron.
  await Promise.allSettled([...updatedSales].map(recomputeSaleSubtotalFromLines))
}

/** Envía lo guardado sin internet al volver la conexión, al abrir la app y al volver a ella. */
export function OfflineSyncManager() {
  const { isOnline } = useNetwork()
  const queryClient = useQueryClient()
  const pendingCount = useOfflineStore((s) => s.pendingSales.length + s.pendingSaleLines.length)
  const [isSyncing, setIsSyncing] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const retry = () => {
      if (document.visibilityState === "visible") setAttempt((n) => n + 1)
    }
    document.addEventListener("visibilitychange", retry)
    return () => document.removeEventListener("visibilitychange", retry)
  }, [])

  // pendingCount se lee al momento: si un envío falla no se reintenta en ciclo.
  const hasPending = pendingCount > 0
  useEffect(() => {
    if (!isOnline || !hasPending || syncing) return
    syncing = true
    setIsSyncing(true)
    syncPending().finally(() => {
      syncing = false
      setIsSyncing(false)
      queryClient.invalidateQueries({ queryKey: ["Sale"] })
      queryClient.invalidateQueries({ queryKey: ["SaleLine"] })
    })
  }, [isOnline, hasPending, attempt, queryClient])

  return <SyncModal open={isSyncing} />
}
