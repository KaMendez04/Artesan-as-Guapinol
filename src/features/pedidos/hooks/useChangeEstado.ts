import { sileo } from "sileo"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { ESTADOS } from "../constants/estados"
import { schedulePedidoNotifications } from "../services/pedido-notifications"
import type { Pedido, PedidoEstado } from "../types/pedido.types"
import { useUpdatePedido } from "./usePedido"

/** Cambia el estado y deja los recordatorios del teléfono al día. */
export function useChangeEstado() {
    const { mutate, isPending } = useUpdatePedido()

    const changeEstado = (pedido: Pedido, estado: PedidoEstado, onDone?: (updated: Pedido) => void) => {
        if (pedido.estado === estado) return
        mutate(
            { id: pedido.id_pedido, dto: { estado } },
            {
                onSuccess: (updated) => {
                    sileo.success({ title: ESTADOS[estado].label })
                    schedulePedidoNotifications(updated).catch(() => {})
                    onDone?.(updated)
                },
                onError: (error) =>
                    sileo.error({ title: "No se pudo cambiar", description: saveErrorDescription(error) }),
            }
        )
    }

    return { changeEstado, isPending }
}
