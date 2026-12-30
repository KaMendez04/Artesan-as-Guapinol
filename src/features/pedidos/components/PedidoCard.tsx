import { CalendarDays, CheckCircle2, User } from "lucide-react"
import { cardClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"
import { useChangeEstado } from "../hooks/useChangeEstado"
import type { Pedido } from "../types/pedido.types"
import { entregaLabel, getSaldo, getUrgencia, isPendiente, NEXT_STEP } from "../utils/entrega"
import { PedidoStatusBadge } from "./PedidoStatusBadge"

interface PedidoCardProps {
    pedido: Pedido
    onView: (pedido: Pedido) => void
}

export function PedidoCard({ pedido, onView }: PedidoCardProps) {
    const { changeEstado, isPending } = useChangeEstado()
    const next = NEXT_STEP[pedido.estado]
    const pendiente = isPendiente(pedido)
    const late = pendiente && getUrgencia(pedido.fecha_entrega) === "atrasado"
    const saldo = pendiente ? getSaldo(pedido) : null

    return (
        <li className={cn(cardClass, "overflow-hidden", late && "border-red-400 dark:border-red-400/60")}>
            <button type="button" onClick={() => onView(pedido)} className="flex w-full items-start gap-3 p-4 text-left">
                {pedido.imagen_referencia && (
                    <img
                        src={thumbnailUrl(pedido.imagen_referencia, 200, 200)}
                        alt=""
                        loading="lazy"
                        className="size-20 shrink-0 rounded-xl object-cover"
                    />
                )}
                <span className="grid min-w-0 flex-1 gap-1.5">
                    <PedidoStatusBadge estado={pedido.estado} />
                    <span className="line-clamp-2 text-base font-semibold break-words">{pedido.descripcion}</span>
                    {pedido.nombre_cliente && (
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                            <User className="size-4 shrink-0" />
                            <span className="truncate">{pedido.nombre_cliente}</span>
                        </span>
                    )}
                    {pedido.fecha_entrega && (
                        <span className={cn(
                            "flex items-center gap-2 text-sm",
                            late ? "font-semibold text-red-700 dark:text-red-300" : "text-muted-foreground"
                        )}>
                            <CalendarDays className="size-4 shrink-0" />
                            <span className="first-letter:uppercase">{entregaLabel(pedido.fecha_entrega)}</span>
                        </span>
                    )}
                    {saldo !== null && (
                        <span className="text-sm font-semibold">
                            {saldo > 0 ? `Falta cobrar ${formatColones(saldo)}` : "Ya está pagado"}
                        </span>
                    )}
                </span>
            </button>
            {next && (
                <div className="px-4 pb-4">
                    <button
                        type="button"
                        disabled={isPending}
                        onClick={() => changeEstado(pedido, next.estado)}
                        className={cn(secondaryButtonClass, "w-full border-brand text-brand")}
                    >
                        <CheckCircle2 className="size-5" />
                        {isPending ? "Guardando…" : next.label}
                    </button>
                </div>
            )}
        </li>
    )
}
