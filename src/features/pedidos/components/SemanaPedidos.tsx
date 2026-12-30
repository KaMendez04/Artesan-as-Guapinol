import { addDays, format } from "date-fns"
import { es } from "date-fns/locale"
import { heroClass } from "@/shared/components/ui/field"
import { cn } from "@/shared/utils"
import type { Pedido } from "../types/pedido.types"

interface SemanaPedidosProps {
    /** Solo los que faltan por entregar */
    pendientes: Pedido[]
    /** Día elegido, en formato yyyy-MM-dd */
    dia: string | null
    onDia: (dia: string | null) => void
}

const DIAS = 7

/** Los próximos siete días de un vistazo; se toca un día para ver qué hay que entregar. */
export function SemanaPedidos({ pendientes, dia, onDia }: SemanaPedidosProps) {
    const today = new Date()
    const days = Array.from({ length: DIAS }, (_, i) => {
        const date = addDays(today, i)
        const id = format(date, "yyyy-MM-dd")
        return { id, date, isToday: i === 0, count: pendientes.filter((p) => p.fecha_entrega === id).length }
    })
    const total = days.reduce((acc, d) => acc + d.count, 0)

    return (
        <section aria-label="Tu semana" className={cn(heroClass, "grid gap-3 p-4")}>
            <h2 className="text-lg font-bold">
                {total === 0 ? "No hay entregas esta semana" : total === 1 ? "Esta semana entregás 1 pedido" : `Esta semana entregás ${total} pedidos`}
            </h2>
            <div className="grid grid-cols-7 gap-1">
                {days.map(({ id, date, isToday, count }) => {
                    const active = dia === id
                    return (
                        <button
                            key={id}
                            type="button"
                            disabled={count === 0}
                            aria-pressed={active}
                            aria-label={`${format(date, "EEEE d", { locale: es })}: ${count} por entregar`}
                            onClick={() => onDia(active ? null : id)}
                            className="grid min-w-0 content-start justify-items-center gap-1 rounded-xl py-1 transition active:scale-95 disabled:active:scale-100"
                        >
                            <span className={cn("text-xs", isToday ? "font-bold" : "text-muted-foreground")}>
                                {isToday ? "Hoy" : format(date, "EEE", { locale: es }).replace(".", "")}
                            </span>
                            <span className={cn(
                                "flex size-10 items-center justify-center rounded-full text-base font-bold",
                                count > 0 ? "bg-brand text-brand-foreground" : "bg-card text-muted-foreground",
                                active && "ring-3 ring-brand ring-offset-2 ring-offset-card"
                            )}>
                                {format(date, "d")}
                            </span>
                            {count > 1 && <span className="text-xs font-bold text-brand">×{count}</span>}
                        </button>
                    )
                })}
            </div>
        </section>
    )
}
