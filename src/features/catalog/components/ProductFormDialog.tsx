import { useState } from "react"
import { sileo } from "sileo"
import { fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { MultiImageUpload } from "@/shared/components/ui/multi-image-upload"
import { useCreateProduct, useUpdateProduct } from "../hooks/useProduct"
import type { Category } from "../types/category.types"
import type { Product } from "../types/product.types"

interface ProductFormDialogProps {
    open: boolean
    onClose: () => void
    categories: Category[]
    product: Product | null
    /** Categoría sugerida al crear uno nuevo. */
    defaultCategoryId?: number
}

export function ProductFormDialog({ open, onClose, categories, product, defaultCategoryId }: ProductFormDialogProps) {
    const [name, setName] = useState(product?.name ?? "")
    const [price, setPrice] = useState(product?.price != null ? String(product.price) : "")
    const [idCategory, setIdCategory] = useState(String(product?.idCategory ?? defaultCategoryId ?? ""))
    const [images, setImages] = useState<string[]>(product?.images ?? [])
    const [uploading, setUploading] = useState(false)

    const createProduct = useCreateProduct()
    const updateProduct = useUpdateProduct()
    const saving = createProduct.isPending || updateProduct.isPending
    const canSave = !!name.trim() && !!price && !!idCategory && !saving && !uploading

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const dto = { name: name.trim(), price: Number(price), idCategory: Number(idCategory), images }
        const options = {
            onSuccess: () => {
                sileo.success({ title: product ? "Producto actualizado" : "Producto agregado" })
                onClose()
            },
            onError: () =>
                sileo.error({ title: "No se guardó", description: "Revisá el internet e intentá otra vez." }),
        }
        if (product) updateProduct.mutate({ id: product.idProduct, dto }, options)
        else createProduct.mutate({ ...dto, state: "active" }, options)
    }

    return (
        <FormDialog open={open} onClose={onClose} title={product ? "Editar producto" : "Nuevo producto"}>
            <form onSubmit={handleSubmit} className="grid gap-5">
                <Field label="Fotos" htmlFor="product-images">
                    <MultiImageUpload id="product-images" value={images} onChange={setImages} onUploadingChange={setUploading} />
                </Field>
                <Field label="Nombre" htmlFor="product-name">
                    <input id="product-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pulsera de semillas" required className={fieldClass} />
                </Field>
                <Field label="Precio (₡)" htmlFor="product-price">
                    <input id="product-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} placeholder="0" required className={fieldClass} />
                </Field>
                <Field label="Categoría" htmlFor="product-category">
                    <select id="product-category" value={idCategory} onChange={(e) => setIdCategory(e.target.value)} required className={fieldClass}>
                        <option value="">Elegí una</option>
                        {categories.map((c) => <option key={c.idCategory} value={c.idCategory}>{c.name}</option>)}
                    </select>
                </Field>
                <button type="submit" disabled={!canSave} className={primaryButtonClass}>
                    {uploading ? "Subiendo foto…" : saving ? "Guardando…" : "Guardar producto"}
                </button>
            </form>
        </FormDialog>
    )
}
