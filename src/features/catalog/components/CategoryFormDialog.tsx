import { useState } from "react"
import { sileo } from "sileo"
import { chipClass, fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { ImageUpload } from "@/shared/components/ui/image-upload"
import { cn } from "@/shared/utils"
import { useCreateCategory, useUpdateCategory } from "../hooks/useCategory"
import type { Category, CategoryState } from "../types/category.types"

interface CategoryFormDialogProps {
    open: boolean
    onClose: () => void
    category: Category | null
}

const STATES: { id: CategoryState; label: string }[] = [
    { id: "active", label: "Sí" },
    { id: "inactive", label: "No" },
]

export function CategoryFormDialog({ open, onClose, category }: CategoryFormDialogProps) {
    const [name, setName] = useState(category?.name ?? "")
    const [state, setState] = useState<CategoryState>(category?.state ?? "active")
    const [imageUrl, setImageUrl] = useState<string | null>(category?.image_url ?? null)
    const [uploading, setUploading] = useState(false)

    const create = useCreateCategory()
    const update = useUpdateCategory()
    const saving = create.isPending || update.isPending

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const dto = { name: name.trim(), state, image_url: imageUrl }
        const options = {
            onSuccess: () => {
                sileo.success({ title: category ? "Categoría actualizada" : "Categoría agregada" })
                onClose()
            },
            onError: () =>
                sileo.error({ title: "No se guardó", description: "Revisá el internet e intentá otra vez." }),
        }
        if (category) update.mutate({ id: category.idCategory, dto }, options)
        else create.mutate(dto, options)
    }

    return (
        <FormDialog open={open} onClose={onClose} title={category ? "Editar categoría" : "Nueva categoría"}>
            <form onSubmit={handleSubmit} className="grid gap-5">
                <Field label="Nombre" htmlFor="cat-name">
                    <input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pulseras" required className={fieldClass} />
                </Field>
                <Field label="Foto" htmlFor="cat-image" hint="opcional">
                    <ImageUpload id="cat-image" value={imageUrl} onChange={setImageUrl} onUploadStart={() => setUploading(true)} onUploadEnd={() => setUploading(false)} />
                </Field>
                <Field label="¿La ven los clientes?">
                    <div className="grid grid-cols-2 gap-2">
                        {STATES.map(({ id, label }) => (
                            <button key={id} type="button" aria-pressed={state === id} onClick={() => setState(id)} className={cn(chipClass(state === id), "justify-center rounded-2xl")}>
                                {label}
                            </button>
                        ))}
                    </div>
                </Field>
                <button type="submit" disabled={saving || uploading || !name.trim()} className={primaryButtonClass}>
                    {uploading ? "Subiendo foto…" : saving ? "Guardando…" : "Guardar categoría"}
                </button>
            </form>
        </FormDialog>
    )
}
