import { useState } from "react"
import { sileo } from "sileo"
import { FormError } from "@/features/auth/components/AuthCard"
import { PasswordInput } from "@/features/auth/components/PasswordInput"
import { authErrorMessage, changePassword, validateNewPassword } from "@/features/auth/services/auth.service"
import { primaryButtonClass } from "@/shared/components/ui/field"

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [repeat, setRepeat] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const problem = validateNewPassword(next, repeat)
    if (problem) {
      setError(problem)
      return
    }
    setError("")
    setSaving(true)
    try {
      await changePassword(current, next)
      sileo.success({ title: "Contraseña cambiada" })
      setCurrent("")
      setNext("")
      setRepeat("")
    } catch (err) {
      const wrongCurrent = (err as { code?: string }).code === "invalid_credentials"
      setError(wrongCurrent ? "La contraseña actual no es correcta." : authErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <PasswordInput id="current-password" label="Contraseña actual" value={current} onChange={setCurrent} autoComplete="current-password" />
      <PasswordInput id="next-password" label="Contraseña nueva" value={next} onChange={setNext} autoComplete="new-password" />
      <PasswordInput id="next-password-repeat" label="Repetí la nueva" value={repeat} onChange={setRepeat} autoComplete="new-password" />
      <FormError message={error} />
      <button type="submit" disabled={saving} className={primaryButtonClass}>
        {saving ? "Guardando…" : "Cambiar contraseña"}
      </button>
    </form>
  )
}
