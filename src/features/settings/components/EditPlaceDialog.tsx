import { useState } from "react"
import { Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { DeletePlaceModal } from "@/features/sales/components/DeletePlaceModal"
import { useRenamePlace } from "@/features/sales/hooks/usePlace"
import type { Place } from "@/features/sales/services/place.service"
import { dangerButtonClass, fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { saveErrorDescription } from "@/shared/utils/dbError"

interface EditPlaceDialogProps {
  place: Place
  /** Los demás lugares, para no dejar dos con el mismo nombre */
  others: Place[]
  onClose: () => void
}

export function EditPlaceDialog({ place, others, onClose }: EditPlaceDialogProps) {
  const [name, setName] = useState(place.name)
  const [deleting, setDeleting] = useState(false)
  const { mutate, isPending } = useRenamePlace()

  const cleanName = name.trim()
  const repeated = others.some((p) => p.name.trim().toLowerCase() === cleanName.toLowerCase())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutate({ idPlace: place.idPlace, name: cleanName }, {
      onSuccess: () => {
        sileo.success({ title: "Lugar actualizado" })
        onClose()
      },
      onError: (error) => sileo.error({ title: "No se guardó", description: saveErrorDescription(error) }),
    })
  }

  return (
    <FormDialog open onClose={onClose} title="Editar lugar">
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Field label="Nombre" htmlFor="place-name">
          <input id="place-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" required className={fieldClass} />
        </Field>
        {repeated && <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-300">Ya hay un lugar con ese nombre.</p>}
        <button type="submit" disabled={isPending || !cleanName || repeated || cleanName === place.name} className={primaryButtonClass}>
          {isPending ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" onClick={() => setDeleting(true)} className={dangerButtonClass}>
          <Trash2 className="size-5" />
          Borrar este lugar
        </button>
      </form>
      <DeletePlaceModal place={deleting ? place : null} onClose={() => setDeleting(false)} onDeleted={onClose} />
    </FormDialog>
  )
}
