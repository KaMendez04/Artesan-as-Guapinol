import { useEffect } from "react"
import { useQueryClient, type QueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { sendPendingSaleLine } from "@/features/sales/services/saleLine.service"
import { sendPendingSale } from "@/features/sales/services/sale.service"
import { recomputeSaleSubtotalFromLines } from "@/features/sales/services/saleTotals.service"
import { useNetwork } from "@/shared/hooks/useNetwork"
import { useOfflineStore } from "@/shared/store/useOfflineStore"
import { isConnectionError, withTimeout } from "@/shared/utils/connection"

const RETRY_MS = 30_000

/** Evita que dos envíos a la vez dupliquen ventas. */
let syncing = false

const countPending = () => {
  const { pendingSales, pendingSaleLines, pendingTotals } = useOfflineStore.getState()
  return pendingSales.length + pendingSaleLines.length + pendingTotals.length
}

/** Sin conexión se corta todo; otro error no debe frenar lo demás. */
async function attempt(run: () => Promise<void>) {
  try {
    await run()
  } catch (error) {
    if (isConnectionError(error)) throw error
    console.error("Error al enviar algo pendiente:", error)
  }
}

async function syncPending(queryClient: QueryClient) {
  const store = useOfflineStore.getState

  // 1) Ventas. Apenas se crea una, sale de pendientes.
  for (const sale of store().pendingSales) {
    await attempt(async () => {
      const created = await withTimeout((signal) =>
        sendPendingSale({ idSale: sale.offlineId, idPlace: sale.idPlace, dateSale: new Date(sale.dateSale) }, signal)
      )
      // Si la señal se va otra vez, la venta se sigue viendo
      queryClient.setQueryData(["Sale", "detail", created.idSale], created)
      store().markSaleSynced(sale.offlineId, created.idSale)
    })
  }

  // 2) Artículos cuya venta ya existe en el servidor.
  const waiting = new Set(store().pendingSales.map((s) => s.offlineId))
  for (const line of store().pendingSaleLines.filter((l) => !waiting.has(l.offlineId))) {
    await attempt(async () => {
      const { offlineId, ...rest } = line
      await withTimeout((signal) => sendPendingSaleLine({ idSale: offlineId, ...rest }, signal))
      store().addPendingTotal(offlineId)
      store().removePendingSaleLine(line)
    })
  }

  // 3) Totales de las ventas que cambiaron.
  for (const idSale of store().pendingTotals) {
    await attempt(async () => {
      await withTimeout(() => recomputeSaleSubtotalFromLines(idSale))
      store().removePendingTotal(idSale)
    })
  }
}

/**
 * Envía lo guardado sin internet: al volver la conexión, al abrir la app, al volver a ella
 * y cada 30 segundos mientras falte algo. Va por detrás, sin tapar la pantalla.
 */
export function OfflineSyncManager() {
  const { isOnline } = useNetwork()
  const queryClient = useQueryClient()
  const hasPending = useOfflineStore((s) => s.pendingSales.length + s.pendingSaleLines.length + s.pendingTotals.length > 0)

  useEffect(() => {
    if (!isOnline || !hasPending) return

    const sync = async () => {
      if (syncing || document.visibilityState !== "visible") return
      syncing = true
      const before = countPending()
      const hadSales = useOfflineStore.getState().pendingSales.length + useOfflineStore.getState().pendingSaleLines.length > 0
      await syncPending(queryClient).catch(() => {})
      syncing = false

      if (countPending() === before) return
      queryClient.invalidateQueries({ queryKey: ["Sale"] })
      queryClient.invalidateQueries({ queryKey: ["SaleLine"] })
      if (hadSales && countPending() === 0) sileo.success({ title: "Todo enviado", description: "Lo que anotaste sin internet ya se guardó." })
    }

    sync()
    const timer = window.setInterval(sync, RETRY_MS)
    document.addEventListener("visibilitychange", sync)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [isOnline, hasPending, queryClient])

  return null
}
