import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { sileo } from "sileo"
import { supabase } from "@/lib/supabase"
import { BrandSplash } from "@/shared/components/BrandSplash"
import { primaryButtonClass } from "@/shared/components/ui/field"
import { AuthCard, FormError } from "../components/AuthCard"
import { PasswordInput } from "../components/PasswordInput"
import { authErrorMessage, setNewPassword, validateNewPassword } from "../services/auth.service"

/** Aquí llega la persona desde el enlace del correo. */
export default function NewPasswordPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking")
  const [password, setPassword] = useState("")
  const [repeat, setRepeat] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    // getSession espera a que Supabase termine de leer el enlace.
    supabase.auth.getSession().then(({ data }) => {
      if (active) setStatus(data.session ? "ready" : "invalid")
    })
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const problem = validateNewPassword(password, repeat)
    if (problem) {
      setError(problem)
      return
    }
    setError("")
    setSaving(true)
    try {
      await setNewPassword(password)
      sileo.success({ title: "Contraseña cambiada" })
      navigate("/app", { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
      setSaving(false)
    }
  }

  if (status === "checking") return <BrandSplash />

  if (status === "invalid") {
    return (
      <AuthCard title="El enlace ya no sirve" description="Los enlaces vencen por seguridad. Pedí uno nuevo, es rápido.">
        <Link to="/recuperar" className={`${primaryButtonClass} w-full`}>Pedir otro enlace</Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Contraseña nueva" description="Escribila dos veces para estar seguros.">
      <form onSubmit={handleSubmit} className="grid gap-5">
        <PasswordInput id="new-password" label="Contraseña nueva" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordInput id="repeat-password" label="Repetila" value={repeat} onChange={setRepeat} autoComplete="new-password" />
        <FormError message={error} />
        <button type="submit" disabled={saving} className={primaryButtonClass}>
          {saving ? "Guardando…" : "Guardar contraseña"}
        </button>
      </form>
    </AuthCard>
  )
}
