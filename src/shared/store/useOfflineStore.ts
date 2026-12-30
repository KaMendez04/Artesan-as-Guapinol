import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface OfflineSale {
  offlineId: string;
  idPlace: number;
  dateSale: string;
  subtotal: number;
  oweMoney: boolean;
}

export interface OfflineSaleLine {
  offlineId: string; // References OfflineSale.offlineId
  idCategory: number;
  qty: number;
  unitPrice: number;
  subtotal: number;
  oweMoney: boolean;
  sinpe: boolean;
}

interface OfflineState {
  pendingSales: OfflineSale[];
  pendingSaleLines: OfflineSaleLine[];
  
  // Actions
  addPendingSale: (sale: OfflineSale) => void;
  addPendingSaleLine: (line: OfflineSaleLine) => void;
  /** La venta ya está en el servidor: sus artículos pasan a usar el id real. */
  markSaleSynced: (offlineId: string, idSale: string) => void;
  removePendingSaleLine: (line: OfflineSaleLine) => void;
  /** Quita del teléfono una venta pendiente y todos sus artículos pendientes. */
  removeSale: (idSale: string) => void;
  clearAll: () => void;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set) => ({
      pendingSales: [],
      pendingSaleLines: [],

      addPendingSale: (sale) => 
        set((state) => ({
          pendingSales: [...state.pendingSales, sale]
        })),

      addPendingSaleLine: (line) =>
        set((state) => ({
          pendingSaleLines: [...state.pendingSaleLines, line]
        })),

      markSaleSynced: (offlineId, idSale) =>
        set((state) => ({
          pendingSales: state.pendingSales.filter(s => s.offlineId !== offlineId),
          pendingSaleLines: state.pendingSaleLines.map(l =>
            l.offlineId === offlineId ? { ...l, offlineId: idSale } : l
          )
        })),

      removePendingSaleLine: (line) =>
        set((state) => ({
          pendingSaleLines: state.pendingSaleLines.filter(l => l !== line)
        })),

      removeSale: (idSale) =>
        set((state) => ({
          pendingSales: state.pendingSales.filter(s => s.offlineId !== idSale),
          pendingSaleLines: state.pendingSaleLines.filter(l => l.offlineId !== idSale)
        })),

      clearAll: () => set({ pendingSales: [], pendingSaleLines: [] })
    }),
    {
      name: 'artesan-guapinol-offline-sales',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
