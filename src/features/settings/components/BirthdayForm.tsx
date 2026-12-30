import { useState } from "react"
import { sileo } from "sileo"
import { authErrorMessage } from "@/features/auth/services/auth.service"
import { useBirthday, useSaveBirthday } from "@/shared/season/useSeason"
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { Field } from "@/shared/components/ui/form-dialog"

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre",
]

/** 2024 es bisiesto: así febrero ofrece el 29. */
const daysIn = (month: number) => new Date(2024, month || 1, 0).getDate()
const twoDigits = (n: number) => String(n).padStart(2, "0")

export function BirthdayForm() {
  const { data } = useBirthday()
  const { mutate, isPending } = useSaveBirthday()
  // null = la persona no ha tocado el campo; se muestra lo guardado.
  const [draft, setDraft] = useState<{ month: number; day: number } | null>(null)

  const [savedMonth = 0, savedDay = 0] = data?.day?.split("-").map(Number) ?? []
  const { month, day } = draft ?? { month: savedMonth, day: savedDay }
  const change = (next: { month: number; day: number }) =>
    setDraft({ ...next, day: Math.min(next.day, daysIn(next.month)) })

  const save = (value: string | null) =>
    mutate(value, {
      onSuccess: () => {
        setDraft(value ? null : { month: 0, day: 0 })
        sileo.success({ title: value ? "Cumpleaños guardado" : "Cumpleaños quitado" })
      },
      onError: (error) => sileo.error({ title: "No se guardó", description: authErrorMessage(error) }),
    })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save(`${twoDigits(month)}-${twoDigits(day)}`)
      }}
      className="grid gap-4"
    >
      <div className="grid grid-cols-[2fr_3fr] gap-3">
        <Field label="Día" htmlFor="birthday-day">
          <select id="birthday-day" value={day} onChange={(e) => change({ month, day: Number(e.target.value) })} className={fieldClass}>
            <option value={0}>Día</option>
            {Array.from({ length: daysIn(month) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </Field>
        <Field label="Mes" htmlFor="birthday-month">
          <select id="birthday-month" value={month} onChange={(e) => change({ month: Number(e.target.value), day })} className={fieldClass}>
            <option value={0}>Mes</option>
            {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
          </select>
        </Field>
      </div>
      <p className="text-sm text-muted-foreground">Queda en tu cuenta. Cada persona pone el suyo desde su propio correo.</p>
      <button type="submit" disabled={isPending || !month || !day} className={primaryButtonClass}>
        {isPending ? "Guardando…" : "Guardar"}
      </button>
      {data?.day && (
        <button type="button" disabled={isPending} onClick={() => save(null)} className={secondaryButtonClass}>Quitar</button>
      )}
    </form>
  )
}
