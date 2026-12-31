import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister"

/** Lo que hace falta para vender sin señal: nunca se sacrifica si el teléfono se queda sin espacio. */
const ESSENTIAL = ["categories", "products", "Place"]

export const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: "artesanias-guapinol-query-cache",
  // Sin espacio: se quita lo más viejo que no sea esencial y se vuelve a intentar
  retry: ({ persistedClient }) => {
    const { queries } = persistedClient.clientState
    const oldest = queries
      .filter((q) => !ESSENTIAL.includes(String(q.queryKey[0])))
      .sort((a, b) => a.state.dataUpdatedAt - b.state.dataUpdatedAt)[0]
    if (!oldest) return undefined
    return {
      ...persistedClient,
      clientState: { ...persistedClient.clientState, mutations: [], queries: queries.filter((q) => q !== oldest) },
    }
  },
})
