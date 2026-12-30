import { useState } from "react"
import { sileo } from "sileo"
import { supabase } from "@/lib/supabase"
import { FormError } from "@/features/auth/components/AuthCard"
import { PasswordInput } from "@/features/auth/components/PasswordInput"
import { authErrorMessage, MIN_PASSWORD_LENGTH } from "@/features/auth/services/auth.service"
import { fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field } from "@/shared/components/ui/form-dialog"
import { APP_CONFIG } from "@/shared/constants/config"

export function CreateUserForm() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña necesita al menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      return
    }
    setError("")
    setSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: APP_CONFIG.PROD_URL,
          data: { full_name: fullName.trim() || null, role: "user" },
        },
      })
      if (signUpError) throw signUpError
      // Crear una cuenta puede cambiar la sesión: se recupera la de quien la creó.
      if (session) await supabase.auth.setSession(session)

      sileo.success({ title: "Usuario creado", description: "Puede que tenga que confirmar su correo." })
      setFullName("")
      setEmail("")
      setPassword("")
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <Field label="Nombre" htmlFor="user-name" hint="opcional">
        <input id="user-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={fieldClass} />
      </Field>
      <Field label="Correo" htmlFor="user-email">
        <input id="user-email" type="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
      </Field>
      <PasswordInput id="user-password" label="Contraseña" value={password} onChange={setPassword} autoComplete="new-password" />
      <FormError message={error} />
      <button type="submit" disabled={saving} className={primaryButtonClass}>
        {saving ? "Creando…" : "Crear usuario"}
      </button>
    </form>
  )
}
