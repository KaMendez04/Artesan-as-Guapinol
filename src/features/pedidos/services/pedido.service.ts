import { supabase } from "@/lib/supabase"
import type {
    Pedido,
    CreatePedidoDto,
    UpdatePedidoDto,
    PedidoFilters,
} from "@/features/pedidos/types/pedido.types"

const TABLE = "Pedidos" as const

export async function getPedidos(filters?: PedidoFilters): Promise<Pedido[]> {
    let query = supabase.from(TABLE).select("*").order("created_at", { ascending: false })
    if (filters?.estado) query = query.eq("estado", filters.estado)

    const { data, error } = await query
    if (error) throw error
    return data as Pedido[]
}

export async function getPedidoById(id: string): Promise<Pedido> {
    const { data, error } = await supabase.from(TABLE).select("*").eq("id_pedido", id).single()
    if (error) throw error
    return data as Pedido
}

export async function createPedido(dto: CreatePedidoDto): Promise<Pedido> {
    const { data, error } = await supabase.from(TABLE).insert([dto]).select("*").single()
    if (error) throw error
    return data as Pedido
}

export async function updatePedido(id: string, dto: UpdatePedidoDto): Promise<Pedido> {
    const { data, error } = await supabase
        .from(TABLE)
        .update(dto)
        .eq("id_pedido", id)
        .select("*")
        .maybeSingle()

    if (error) throw error
    if (!data) throw new Error("El pedido ya no existe o no tenés permiso para cambiarlo.")
    return data as Pedido
}

export async function deletePedido(id: string): Promise<void> {
    const { error } = await supabase.from(TABLE).delete().eq("id_pedido", id)
    if (error) throw error
}
