import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { ThemeProvider } from "@/shared/components/theme-provider";
import { applyFont, readStoredFont } from "@/shared/theme/fonts";
import App from "./App.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,       // 5 minutos en memoria
      gcTime: 1000 * 60 * 60 * 24 * 7, // 7 días — se mantiene en cache offline
      refetchOnWindowFocus: false,
    },
    // Sin internet los guardados igual deben correr: son los que ponen la venta en la cola.
    mutations: { networkMode: "always" },
  },
});

const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: "artesanias-guapinol-query-cache",
});

applyFont(readStoredFont());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 días
      }}
    >
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </PersistQueryClientProvider>
  </StrictMode>,
);
