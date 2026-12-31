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
  /** Falta en lo guardado con versiones viejas de la app */
  created_at?: string;
}

interface OfflineState {
  pendingSales: OfflineSale[];
  pendingSaleLines: OfflineSaleLine[];
  /** Ventas ya enviadas a las que falta recalcularles el total */
  pendingTotals: string[];
  
  // Actions
  addPendingSale: (sale: OfflineSale) => void;
  addPendingSaleLine: (line: OfflineSaleLine) => void;
  /** La venta ya está en el servidor: sus artículos pasan a usar el id real. */
  markSaleSynced: (offlineId: string, idSale: string) => void;
  removePendingSaleLine: (line: OfflineSaleLine) => void;
  addPendingTotal: (idSale: string) => void;
  removePendingTotal: (idSale: string) => void;
  /** Quita del teléfono una venta pendiente y todos sus artículos pendientes. */
  removeSale: (idSale: string) => void;
  clearAll: () => void;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set) => ({
      pendingSales: [],
      pendingSaleLines: [],
      pendingTotals: [],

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

      addPendingTotal: (idSale) =>
        set((state) => ({ pendingTotals: [...new Set([...state.pendingTotals, idSale])] })),

      removePendingTotal: (idSale) =>
        set((state) => ({ pendingTotals: state.pendingTotals.filter((id) => id !== idSale) })),

      removeSale: (idSale) =>
        set((state) => ({
          pendingSales: state.pendingSales.filter(s => s.offlineId !== idSale),
          pendingSaleLines: state.pendingSaleLines.filter(l => l.offlineId !== idSale),
          pendingTotals: state.pendingTotals.filter((id) => id !== idSale)
        })),

      clearAll: () => set({ pendingSales: [], pendingSaleLines: [], pendingTotals: [] })
    }),
    {
      name: 'artesan-guapinol-offline-sales',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
