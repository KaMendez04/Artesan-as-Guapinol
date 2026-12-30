import { useState } from "react"
import { Bell, ClipboardList, ArrowRight, X, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { differenceInCalendarDays } from "date-fns"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import { PedidoStatusBadge } from "@/features/pedidos/components/PedidoStatusBadge"
import { usePedidos } from "@/features/pedidos/hooks/usePedido"
import { cancelPedidoNotifications } from "@/features/pedidos/services/pedido-notifications"
import type { Pedido, PedidoEstado } from "@/features/pedidos/types/pedido.types"

const INACTIVE: PedidoEstado[] = ["entregado", "cancelado"]

type Urgency = "high" | "medium"

function getUrgency(p: Pedido): Urgency | null {
    if (INACTIVE.includes(p.estado)) return null
    if (p.fecha_entrega) {
        const days = differenceInCalendarDays(
            new Date(p.fecha_entrega + "T00:00:00"),
            new Date()
        )
        if (days <= 1) return "high"
        if (days <= 5) return "medium"
    }
    return null
}

export function NotificationBell() {
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [dismissed, setDismissed] = useState<Set<string>>(new Set())
    const { data: pedidos = [] } = usePedidos()

    const alerts = pedidos
        .map((p) => ({ pedido: p, urgency: getUrgency(p) }))
        .filter((x): x is { pedido: Pedido; urgency: Urgency } => x.urgency !== null && !dismissed.has(x.pedido.id_pedido))
        .sort((a, b) => (a.urgency === "high" ? -1 : 1) - (b.urgency === "high" ? -1 : 1))

    function handleDismiss(pedidoId: string) {
        cancelPedidoNotifications(pedidoId).catch(() => {})
        setDismissed((prev) => new Set(prev).add(pedidoId))
    }

    function handleDismissAll() {
        alerts.forEach(({ pedido }) => cancelPedidoNotifications(pedido.id_pedido).catch(() => {}))
        setDismissed((prev) => {
            const next = new Set(prev)
            alerts.forEach(({ pedido }) => next.add(pedido.id_pedido))
            return next
        })
    }

    const totalCount = alerts.length

    const badgeColor = totalCount > 0 ? "bg-red-700" : null

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label="Notificaciones de pedidos"
                    className="relative flex size-12 items-center justify-center rounded-full transition hover:bg-muted active:scale-90"
                >
                    <Bell className="size-6 text-muted-foreground" />
                    {badgeColor && (
                        <span
                            className={`absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold text-white ${badgeColor} ring-2 ring-background`}
                        >
                            {totalCount > 9 ? "9+" : totalCount}
                        </span>
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent
                align="end"
                sideOffset={8}
                className="w-80 max-w-[calc(100vw-2rem)] p-0 rounded-2xl border border-border/60 shadow-2xl bg-card overflow-hidden"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <div className="flex items-center gap-2">
                        <Bell className="size-4 text-brand" />
                        <span className="text-sm font-bold text-foreground">
                            Entregas cercanas
                        </span>
                    </div>
                    {alerts.length > 0 && (
                        <button
                            type="button"
                            onClick={handleDismissAll}
                            className="flex size-11 items-center justify-center text-muted-foreground"
                            aria-label="Limpiar todo"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    )}
                </div>

                {/* List */}
                {alerts.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-8 text-center px-4">
                        <div className="flex size-12 items-center justify-center rounded-full bg-brand/10">
                            <ClipboardList className="size-5 text-brand" />
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                            ¡Todo al día!
                        </p>
                        <p className="text-xs text-muted-foreground">
                            No hay pedidos urgentes
                        </p>
                    </div>
                ) : (
                    <ul className="max-h-72 overflow-y-auto divide-y divide-border">
                        {alerts.slice(0, 6).map(({ pedido }) => {
                            const daysLeft = pedido.fecha_entrega
                                ? differenceInCalendarDays(
                                    new Date(pedido.fecha_entrega + "T00:00:00"),
                                    new Date()
                                )
                                : null

                            const dueLine =
                                daysLeft === null ? null
                                : daysLeft < 0   ? "Atrasado"
                                : daysLeft === 0 ? "Para hoy"
                                : daysLeft === 1 ? "Para mañana"
                                : `En ${daysLeft} días`

                            return (
                                <li
                                    key={pedido.id_pedido}
                                    className="flex items-start gap-3 px-4 py-3 hover:bg-muted transition-colors group/item"
                                >
                                    <div
                                        className="min-w-0 flex-1 cursor-pointer"
                                        onClick={() => {
                                            setOpen(false)
                                            navigate(`/app/pedidos?open=${pedido.id_pedido}`)
                                        }}
                                    >
                                        <p className="text-sm font-semibold text-foreground line-clamp-1">
                                            {pedido.nombre_cliente ?? pedido.descripcion}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                                            <PedidoStatusBadge estado={pedido.estado} />
                                            {dueLine && (
                                                <span className="text-xs font-semibold text-muted-foreground">
                                                    {dueLine}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleDismiss(pedido.id_pedido)}
                                        aria-label="Eliminar notificación"
                                        className="mt-0.5 shrink-0 rounded-full p-3 text-muted-foreground hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 dark:hover:text-red-400 active:bg-red-50 active:text-red-500 transition-all"
                                    >
                                        <X className="size-5" />
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}

                {/* Footer */}
                <div className="border-t border-border px-4 py-2.5">
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false)
                            navigate("/app/pedidos")
                        }}
                        className="flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong transition-colors py-1"
                    >
                        Ver todos
                        <ArrowRight className="size-4" />
                    </button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
