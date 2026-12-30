import { differenceInCalendarDays, format, isSameYear, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import type { Pedido, PedidoEstado } from "../types/pedido.types"

export type Urgencia = "atrasado" | "hoy" | "semana" | "despues" | "sin_fecha"

export const URGENCIAS: { id: Urgencia; label: string }[] = [
    { id: "atrasado", label: "Atrasados" },
    { id: "hoy", label: "Para hoy" },
    { id: "semana", label: "Próximos 7 días" },
    { id: "despues", label: "Más adelante" },
    { id: "sin_fecha", label: "Sin fecha" },
]

export const isPendiente = (pedido: Pedido) =>
    pedido.estado === "en_proceso" || pedido.estado === "terminado"

export function getUrgencia(fecha: string | null, now = new Date()): Urgencia {
    if (!fecha) return "sin_fecha"
    const days = differenceInCalendarDays(parseISO(fecha), now)
    if (days < 0) return "atrasado"
    if (days === 0) return "hoy"
    return days <= 7 ? "semana" : "despues"
}

/** "Hoy", "Mañana", "Hace 2 días", "viernes 9 de enero" */
export function entregaLabel(fecha: string, now = new Date()): string {
    const date = parseISO(fecha)
    const days = differenceInCalendarDays(date, now)
    if (days === 0) return "Hoy"
    if (days === 1) return "Mañana"
    if (days === -1) return "Era para ayer"
    if (days < 0) return `Hace ${-days} días`
    return format(date, isSameYear(date, now) ? "EEEE d 'de' MMMM" : "d 'de' MMMM yyyy", { locale: es })
}

/** Primero lo que hay que entregar antes; sin fecha al final. */
export function compareEntrega(a: Pedido, b: Pedido) {
    if (!a.fecha_entrega || !b.fecha_entrega) {
        return Number(!a.fecha_entrega) - Number(!b.fecha_entrega)
    }
    return a.fecha_entrega.localeCompare(b.fecha_entrega)
}

export function getSaldo(pedido: Pedido): number | null {
    if (pedido.precio_estimado == null) return null
    return Math.max(0, Number(pedido.precio_estimado) - Number(pedido.adelanto ?? 0))
}

/** El siguiente paso normal de un pedido, o null si ya terminó su camino. */
export const NEXT_STEP: Record<PedidoEstado, { estado: PedidoEstado; label: string } | null> = {
    en_proceso: { estado: "terminado", label: "Ya está listo" },
    terminado: { estado: "entregado", label: "Ya lo entregué" },
    entregado: null,
    cancelado: null,
}
