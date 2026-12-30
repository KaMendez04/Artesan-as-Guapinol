import { useState } from "react"
import { sileo } from "sileo"
import { DateField } from "@/shared/components/ui/date-field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { primaryButtonClass } from "@/shared/components/ui/field"
import { useCreateSale } from "../hooks/useSale"
import { buildCRZonedISOFromDateValueWithNowTime, toInputDateValue } from "../utils/date"
import { PlacePicker } from "./PlacePicker"

type Props = {
  open: boolean
  onClose: () => void
  onCreated: (idSale: string) => void
}

export function CreateSaleDialog({ open, onClose, onCreated }: Props) {
  const { mutate: createSale, isPending } = useCreateSale()
  const [placeId, setPlaceId] = useState<number | null>(null)
  const [date, setDate] = useState(() => toInputDateValue(new Date()))

  const handleSave = () => {
    if (placeId === null) return
    createSale(
      { idPlace: placeId, dateSale: new Date(buildCRZonedISOFromDateValueWithNowTime(date)) },
      {
        onSuccess: (sale) => {
          onClose()
          onCreated(sale.idSale)
        },
        onError: () =>
          sileo.error({ title: "No se guardó la venta", description: "Revisá el internet e intentá otra vez." }),
      }
    )
  }

  return (
    <FormDialog open={open} onClose={onClose} title="Nueva venta">
      <div className="grid gap-5">
        <Field label="¿Qué día?" htmlFor="sale-date">
          <DateField id="sale-date" value={date} onChange={setDate} />
        </Field>
        <Field label="¿Dónde vendiste?">
          <PlacePicker value={placeId} onChange={setPlaceId} />
        </Field>
        <button type="button" onClick={handleSave} disabled={placeId === null || isPending} className={primaryButtonClass}>
          {isPending ? "Guardando…" : placeId === null ? "Elegí un lugar" : "Continuar"}
        </button>
      </div>
    </FormDialog>
  )
}
