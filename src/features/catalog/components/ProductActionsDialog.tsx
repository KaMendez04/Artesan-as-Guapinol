import { useState } from "react"
import { Eye, EyeOff, MessageCircle, Pencil, Trash2 } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { sileo } from "sileo"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { dangerButtonClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { FormDialog } from "@/shared/components/ui/form-dialog"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { formatColones } from "@/shared/utils/money"
import { openWhatsapp } from "@/shared/utils/whatsapp"
import { useDeleteProduct, useUpdateProduct } from "../hooks/useProduct"
import type { Product } from "../types/product.types"
import { getCatalogUrl, productMessage } from "../utils/share"

interface ProductActionsDialogProps {
    product: Product | null
    categoryName?: string
    onClose: () => void
    onEdit: (product: Product) => void
}

const showError = () =>
    sileo.error({ title: "No se pudo guardar", description: "Revisá el internet e intentá otra vez." })

export function ProductActionsDialog({ product, categoryName, onClose, onEdit }: ProductActionsDialogProps) {
    const [confirmDelete, setConfirmDelete] = useState(false)
    const updateProduct = useUpdateProduct()
    const deleteProduct = useDeleteProduct()

    // Se pide desde antes: así WhatsApp abre de inmediato al tocar.
    const { data: catalogUrl } = useQuery({
        queryKey: ["catalog-share", "url", "general"],
        queryFn: () => getCatalogUrl(),
        enabled: !!product,
    })

    if (!product) return null

    const hidden = product.state === "inactive"
    const images = product.images ?? []

    const handleToggle = () =>
        updateProduct.mutate(
            { id: product.idProduct, dto: { state: hidden ? "active" : "inactive" } },
            {
                onSuccess: () => {
                    sileo.success({ title: hidden ? "Ya lo ven los clientes" : "Producto oculto" })
                    onClose()
                },
                onError: showError,
            }
        )

    const handleDelete = () =>
        deleteProduct.mutate(product.idProduct, {
            onSuccess: () => {
                sileo.success({ title: "Producto borrado" })
                setConfirmDelete(false)
                onClose()
            },
            onError: showError,
        })

    return (
        <FormDialog open onClose={onClose} title={product.name ?? "Producto"} description={categoryName}>
            <div className="grid gap-4">
                {images.length > 0 && (
                    <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto">
                        {images.map((url, i) => (
                            <img
                                key={url}
                                src={thumbnailUrl(url, 800, 800)}
                                alt={`Foto ${i + 1} de ${images.length}`}
                                className={`aspect-square shrink-0 snap-center rounded-2xl object-cover ${images.length > 1 ? "w-3/4" : "mx-auto w-full max-w-72"}`}
                            />
                        ))}
                    </div>
                )}

                <p className="text-3xl font-bold text-brand">{formatColones(product.price)}</p>

                <button type="button" onClick={() => onEdit(product)} className={primaryButtonClass}>
                    <Pencil className="size-5" />
                    Editar
                </button>
                {!hidden && (
                    <button
                        type="button"
                        disabled={!catalogUrl}
                        onClick={() => catalogUrl && openWhatsapp(productMessage(product, catalogUrl))}
                        className={secondaryButtonClass}
                    >
                        <MessageCircle className="size-5" />
                        Enviar por WhatsApp
                    </button>
                )}
                <button type="button" disabled={updateProduct.isPending} onClick={handleToggle} className={secondaryButtonClass}>
                    {hidden ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                    {hidden ? "Mostrar a los clientes" : "Ocultar a los clientes"}
                </button>
                <button type="button" onClick={() => setConfirmDelete(true)} className={dangerButtonClass}>
                    <Trash2 className="size-5" />
                    Borrar
                </button>
            </div>

            <ConfirmModal
                open={confirmDelete}
                onOpenChange={setConfirmDelete}
                onConfirm={handleDelete}
                title="¿Borrar este producto?"
                description="No se puede deshacer. Si solo se agotó, mejor ocultalo a los clientes."
                confirmText="Sí, borrar"
                isLoading={deleteProduct.isPending}
            />
        </FormDialog>
    )
}
