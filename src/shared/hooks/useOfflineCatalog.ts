import { useEffect } from "react"
import { useIsRestoring, useQueryClient } from "@tanstack/react-query"
import { categoriesQuery } from "@/features/catalog/hooks/useCategory"
import { productsQuery } from "@/features/catalog/hooks/useProduct"
import { placesQuery } from "@/features/sales/hooks/usePlace"

const REFRESH_MS = 1000 * 60 * 10

/**
 * Baja solo lo que hace falta para vender sin señal (categorías, productos con sus precios y lugares),
 * sin tener que abrir ninguna pantalla: al abrir la app, al volver a ella, al recuperar el internet y cada 10 minutos.
 */
export function useOfflineCatalog() {
  const queryClient = useQueryClient()
  // Primero se lee lo guardado en el teléfono; después se busca lo nuevo
  const restoring = useIsRestoring()

  useEffect(() => {
    if (restoring) return
    const refresh = () => {
      if (!navigator.onLine || document.visibilityState !== "visible") return
      queryClient.prefetchQuery(categoriesQuery())
      queryClient.prefetchQuery(productsQuery())
      queryClient.prefetchQuery(placesQuery())
    }
    refresh()
    const timer = window.setInterval(refresh, REFRESH_MS)
    window.addEventListener("online", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("online", refresh)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [queryClient, restoring])
}
