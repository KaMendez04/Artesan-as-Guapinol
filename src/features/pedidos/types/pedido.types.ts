export type PedidoEstado = "en_proceso" | "terminado" | "entregado" | "cancelado"

export interface Pedido {
    id_pedido: string
    created_at: string
    descripcion: string
    imagen_referencia: string | null
    fecha_entrega: string | null
    estado: PedidoEstado
    nombre_cliente: string | null
    precio_estimado: number | null
    /** Llegan solo cuando ya se ejecutó docs/sql/2026-12-30-mejoras.sql */
    telefono_cliente?: string | null
    adelanto?: number | null
}

export type CreatePedidoDto = Omit<Pedido, "id_pedido" | "created_at">
export type UpdatePedidoDto = Partial<CreatePedidoDto>

export interface PedidoFilters {
    estado?: PedidoEstado
}
