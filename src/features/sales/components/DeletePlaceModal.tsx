import { sileo } from "sileo"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { useDeletePlace } from "../hooks/usePlace"
import type { Place } from "../services/place.service"

interface DeletePlaceModalProps {
  place: Place | null
  onClose: () => void
  onDeleted: () => void
}

export function DeletePlaceModal({ place, onClose, onDeleted }: DeletePlaceModalProps) {
  const { mutate, isPending } = useDeletePlace()

  const handleConfirm = () => {
    if (!place) return
    mutate(place.idPlace, {
      onSuccess: () => {
        sileo.success({ title: "Lugar borrado" })
        onDeleted()
      },
      onError: (error) =>
        sileo.error({ title: "No se pudo borrar", description: saveErrorDescription(error) }),
    })
  }

  return (
    <ConfirmModal
      open={!!place}
      onOpenChange={(open) => !open && onClose()}
      onConfirm={handleConfirm}
      title={`¿Borrar “${place?.name ?? ""}”?`}
      description="Ya no va a salir al anotar ventas. Las ventas que hiciste ahí no se pierden."
      confirmText="Sí, borrar"
      isLoading={isPending}
    />
  )
}
