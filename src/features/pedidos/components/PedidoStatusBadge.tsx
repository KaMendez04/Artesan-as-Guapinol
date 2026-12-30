import type { PedidoEstado } from "@/features/pedidos/types/pedido.types"
import { cn } from "@/shared/utils"
import { ESTADOS } from "../constants/estados"

interface PedidoStatusBadgeProps {
    estado: PedidoEstado
    className?: string
}

export function PedidoStatusBadge({ estado, className }: PedidoStatusBadgeProps) {
    const { label, className: colors } = ESTADOS[estado]
    return (
        <span className={cn("inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold", colors, className)}>
            {label}
        </span>
    )
}
