import { useState } from "react"
import { CheckCircle2, MessageCircle, Pencil, Phone, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { FormDialog } from "@/shared/components/ui/form-dialog"
import { chipClass, dangerButtonClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { cn } from "@/shared/utils"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { formatColones } from "@/shared/utils/money"
import { openWhatsapp } from "@/shared/utils/whatsapp"
import { ESTADOS } from "../constants/estados"
import { useChangeEstado } from "../hooks/useChangeEstado"
import { useDeletePedido } from "../hooks/usePedido"
import { cancelPedidoNotifications } from "../services/pedido-notifications"
import type { Pedido, PedidoEstado } from "../types/pedido.types"
import { entregaLabel, getSaldo, NEXT_STEP } from "../utils/entrega"

interface PedidoDetailDialogProps {
    pedido: Pedido | null
    onClose: () => void
    onEdit: (pedido: Pedido) => void
}

const ESTADO_IDS = Object.keys(ESTADOS) as PedidoEstado[]

function clientMessage(pedido: Pedido) {
    const greeting = pedido.nombre_cliente ? `¡Hola ${pedido.nombre_cliente}!` : "¡Hola!"
    return pedido.estado === "terminado"
        ? `${greeting} Su pedido ya está listo: ${pedido.descripcion}`
        : `${greeting} Le escribo por su pedido: ${pedido.descripcion}`
}

export function PedidoDetailDialog({ pedido, onClose, onEdit }: PedidoDetailDialogProps) {
    const [confirmDelete, setConfirmDelete] = useState(false)
    const { changeEstado, isPending: changing } = useChangeEstado()
    const { mutate: deletePedido, isPending: deleting } = useDeletePedido()

    if (!pedido) return null

    const next = NEXT_STEP[pedido.estado]
    const saldo = getSaldo(pedido)

    const rows: { label: string; value: string }[] = []
    if (pedido.nombre_cliente) rows.push({ label: "Cliente", value: pedido.nombre_cliente })
    if (pedido.fecha_entrega) rows.push({ label: "Entrega", value: entregaLabel(pedido.fecha_entrega) })
    if (pedido.precio_estimado != null) rows.push({ label: "Precio", value: formatColones(pedido.precio_estimado) })
    if (pedido.adelanto) rows.push({ label: "Adelanto", value: formatColones(pedido.adelanto) })
    if (saldo !== null && pedido.adelanto) rows.push({ label: "Falta cobrar", value: formatColones(saldo) })

    const handleDelete = () =>
        deletePedido(pedido.id_pedido, {
            onSuccess: () => {
                cancelPedidoNotifications(pedido.id_pedido).catch(() => {})
                sileo.success({ title: "Pedido borrado" })
                setConfirmDelete(false)
                onClose()
            },
            onError: (error) =>
                sileo.error({ title: "No se pudo borrar", description: saveErrorDescription(error) }),
        })

    return (
        <FormDialog open onClose={onClose} title={pedido.descripcion}>
            <div className="grid gap-5">
                {pedido.imagen_referencia && (
                    <img
                        src={thumbnailUrl(pedido.imagen_referencia, 800, 800)}
                        alt="Foto de referencia"
                        className="mx-auto aspect-square w-full max-w-72 rounded-2xl object-cover"
                    />
                )}

                {next && (
                    <button type="button" disabled={changing} onClick={() => changeEstado(pedido, next.estado, onClose)} className={primaryButtonClass}>
                        <CheckCircle2 className="size-5" />
                        {next.label}
                    </button>
                )}

                {rows.length > 0 && (
                    <dl className="divide-y divide-border rounded-2xl border border-border px-4">
                        {rows.map(({ label, value }) => (
                            <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                                <dt className="text-sm text-muted-foreground">{label}</dt>
                                <dd className="text-right text-sm font-semibold break-words first-letter:uppercase">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}

                {pedido.telefono_cliente && (
                    <div className="grid grid-cols-2 gap-3">
                        <a href={`tel:${pedido.telefono_cliente}`} className={secondaryButtonClass}>
                            <Phone className="size-5" />
                            Llamar
                        </a>
                        <button type="button" onClick={() => openWhatsapp(clientMessage(pedido), pedido.telefono_cliente)} className={cn(secondaryButtonClass, "px-3")}>
                            <MessageCircle className="size-5" />
                            WhatsApp
                        </button>
                    </div>
                )}

                <div className="grid gap-2">
                    <p className="text-sm font-semibold">¿Cómo va?</p>
                    <div className="flex flex-wrap gap-2">
                        {ESTADO_IDS.map((estado) => (
                            <button
                                key={estado}
                                type="button"
                                disabled={changing}
                                aria-pressed={pedido.estado === estado}
                                onClick={() => changeEstado(pedido, estado, onClose)}
                                className={chipClass(pedido.estado === estado)}
                            >
                                {ESTADOS[estado].label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => onEdit(pedido)} className={secondaryButtonClass}>
                        <Pencil className="size-5" />
                        Editar
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(true)} className={dangerButtonClass}>
                        <Trash2 className="size-5" />
                        Borrar
                    </button>
                </div>
            </div>

            <ConfirmModal
                open={confirmDelete}
                onOpenChange={setConfirmDelete}
                onConfirm={handleDelete}
                title="¿Borrar este pedido?"
                description="Se borra por completo y no se puede deshacer. Si el cliente ya no lo quiere, podés marcarlo como “Cancelado”."
                confirmText="Sí, borrar"
                isLoading={deleting}
            />
        </FormDialog>
    )
}
