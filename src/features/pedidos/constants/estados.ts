import type { PedidoEstado } from "../types/pedido.types"

/** Colores fijos: significan lo mismo en cualquier estilo de la app. */
export const ESTADOS: Record<PedidoEstado, { label: string; className: string }> = {
    en_proceso: { label: "En proceso", className: "bg-amber-100 text-amber-950 dark:bg-amber-400/20 dark:text-amber-100" },
    terminado: { label: "Listo para entregar", className: "bg-sky-100 text-sky-950 dark:bg-sky-400/20 dark:text-sky-100" },
    entregado: { label: "Entregado", className: "bg-green-100 text-green-950 dark:bg-green-400/20 dark:text-green-100" },
    cancelado: { label: "Cancelado", className: "bg-muted text-foreground" },
}
