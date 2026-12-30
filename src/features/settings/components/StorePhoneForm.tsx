import { useState } from "react"
import { sileo } from "sileo"
import { fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field } from "@/shared/components/ui/form-dialog"
import { useProfileStore } from "@/shared/store/useProfileStore"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { useSaveStorePhone, useStorePhone } from "../hooks/useStorePhone"

export function StorePhoneForm() {
  const localPhone = useProfileStore((s) => s.whatsappPhone)
  const setLocalPhone = useProfileStore((s) => s.setWhatsappPhone)
  const { data: savedPhone } = useStorePhone()
  const { mutate, isPending } = useSaveStorePhone()
  // null = la persona no ha tocado el campo; se muestra el número guardado.
  const [draft, setDraft] = useState<string | null>(null)

  const phone = draft ?? (savedPhone ?? localPhone).replace(/\D/g, "").slice(-8)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutate(phone, {
      onSuccess: () => {
        setLocalPhone(phone)
        setDraft(null)
        sileo.success({ title: "Número guardado" })
      },
      onError: (error) => sileo.error({ title: "No se guardó", description: saveErrorDescription(error) }),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <Field label="Número (8 dígitos)" htmlFor="store-phone">
        <input
          id="store-phone"
          value={phone}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 8))}
          inputMode="tel"
          placeholder="88888888"
          className={fieldClass}
        />
      </Field>
      <button type="submit" disabled={isPending || phone.length !== 8} className={primaryButtonClass}>
        {isPending ? "Guardando…" : "Guardar número"}
      </button>
    </form>
  )
}
