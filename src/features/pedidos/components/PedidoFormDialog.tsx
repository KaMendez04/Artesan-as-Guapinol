import { useState } from "react"
import { sileo } from "sileo"
import { FormError } from "@/features/auth/components/AuthCard"
import { DateField } from "@/shared/components/ui/date-field"
import { fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { ImageUpload } from "@/shared/components/ui/image-upload"
import { cn } from "@/shared/utils"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { formatColones } from "@/shared/utils/money"
import { useCreatePedido, useUpdatePedido } from "../hooks/usePedido"
import { schedulePedidoNotifications } from "../services/pedido-notifications"
import type { CreatePedidoDto, Pedido } from "../types/pedido.types"

interface PedidoFormDialogProps {
    open: boolean
    onClose: () => void
    pedido: Pedido | null
}

const toText = (value: number | null | undefined) => (value == null ? "" : String(value))
const toNumber = (text: string) => (text ? Number(text) : null)
const onlyDigits = (text: string) => text.replace(/\D/g, "")

export function PedidoFormDialog({ open, onClose, pedido }: PedidoFormDialogProps) {
    const [descripcion, setDescripcion] = useState(pedido?.descripcion ?? "")
    const [cliente, setCliente] = useState(pedido?.nombre_cliente ?? "")
    const [telefono, setTelefono] = useState(pedido?.telefono_cliente ?? "")
    const [fecha, setFecha] = useState(pedido?.fecha_entrega ?? "")
    const [precio, setPrecio] = useState(toText(pedido?.precio_estimado))
    const [adelanto, setAdelanto] = useState(toText(pedido?.adelanto))
    const [imagen, setImagen] = useState<string | null>(pedido?.imagen_referencia ?? null)
    const [uploading, setUploading] = useState(false)

    const create = useCreatePedido()
    const update = useUpdatePedido()
    const saving = create.isPending || update.isPending

    const saldo = precio ? Number(precio) - Number(adelanto || 0) : null
    const adelantoError = saldo !== null && saldo < 0 ? "El adelanto es más que el precio." : ""

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const dto: CreatePedidoDto = {
            descripcion: descripcion.trim(),
            nombre_cliente: cliente.trim() || null,
            fecha_entrega: fecha || null,
            precio_estimado: toNumber(precio),
            imagen_referencia: imagen,
            estado: pedido?.estado ?? "en_proceso",
        }
        // Se mandan solo si se usan: así la app funciona aunque falte actualizar la base.
        if (telefono || pedido?.telefono_cliente) dto.telefono_cliente = telefono.trim() || null
        if (adelanto || pedido?.adelanto) dto.adelanto = toNumber(adelanto)

        const options = {
            onSuccess: (saved: Pedido) => {
                sileo.success({ title: pedido ? "Pedido actualizado" : "Pedido guardado" })
                schedulePedidoNotifications(saved).catch(() => {})
                onClose()
            },
            onError: (error: Error) =>
                sileo.error({ title: "No se guardó", description: saveErrorDescription(error) }),
        }

        if (pedido) update.mutate({ id: pedido.id_pedido, dto }, options)
        else create.mutate(dto, options)
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title={pedido ? "Editar pedido" : "Nuevo pedido"}
            description="Solo lo primero es obligatorio."
        >
            <form onSubmit={handleSubmit} className="grid gap-5">
                <Field label="¿Qué te pidieron?" htmlFor="ped-descripcion">
                    <textarea
                        id="ped-descripcion"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        placeholder="Pulsera azul con nombre, 20 cm"
                        required
                        rows={3}
                        className={cn(fieldClass, "resize-none")}
                    />
                </Field>

                <Field label="¿Para cuándo?" htmlFor="ped-fecha">
                    <DateField id="ped-fecha" value={fecha} onChange={setFecha} />
                    {fecha && (
                        <button type="button" onClick={() => setFecha("")} className="min-h-11 justify-self-start text-sm font-semibold text-brand underline underline-offset-4">
                            Quitar fecha
                        </button>
                    )}
                </Field>

                <Field label="¿Para quién?" htmlFor="ped-cliente">
                    <input id="ped-cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="María González" className={fieldClass} />
                </Field>

                <Field label="Teléfono" htmlFor="ped-telefono">
                    <input
                        id="ped-telefono"
                        type="tel"
                        inputMode="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value.replace(/[^\d+ -]/g, ""))}
                        placeholder="8888 8888"
                        className={fieldClass}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                    <Field label="Precio (₡)" htmlFor="ped-precio">
                        <input id="ped-precio" inputMode="numeric" value={precio} onChange={(e) => setPrecio(onlyDigits(e.target.value))} placeholder="0" className={fieldClass} />
                    </Field>
                    <Field label="Adelanto (₡)" htmlFor="ped-adelanto">
                        <input id="ped-adelanto" inputMode="numeric" value={adelanto} onChange={(e) => setAdelanto(onlyDigits(e.target.value))} placeholder="0" className={fieldClass} />
                    </Field>
                </div>
                <FormError message={adelantoError} />
                {saldo !== null && saldo >= 0 && adelanto && (
                    <p className="text-sm font-semibold">Falta cobrar {formatColones(saldo)}</p>
                )}

                <Field label="Foto de referencia" htmlFor="ped-imagen">
                    <ImageUpload
                        id="ped-imagen"
                        value={imagen}
                        onChange={setImagen}
                        onUploadStart={() => setUploading(true)}
                        onUploadEnd={() => setUploading(false)}
                    />
                </Field>

                <button
                    type="submit"
                    disabled={saving || uploading || !descripcion.trim() || !!adelantoError}
                    className={primaryButtonClass}
                >
                    {uploading ? "Subiendo foto…" : saving ? "Guardando…" : "Guardar pedido"}
                </button>
            </form>
        </FormDialog>
    )
}
