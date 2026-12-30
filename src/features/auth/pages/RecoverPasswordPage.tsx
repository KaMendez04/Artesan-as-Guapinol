import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { fieldClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { AuthCard, FormError } from "../components/AuthCard"
import { authErrorMessage, sendRecoveryEmail } from "../services/auth.service"

export default function RecoverPasswordPage() {
  const { state } = useLocation()
  const [email, setEmail] = useState<string>(state?.email ?? "")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSending(true)
    try {
      await sendRecoveryEmail(email)
      setSent(true)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <AuthCard
        title="Revisá tu correo"
        description={`Si ${email.trim()} tiene cuenta, le llegará un enlace para poner una contraseña nueva. Mirá también en “No deseados”.`}
      >
        <Link to="/login" className={`${primaryButtonClass} w-full`}>Volver a entrar</Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Olvidé mi contraseña" description="Escribí tu correo y te mandamos un enlace para poner una nueva.">
      <form onSubmit={handleSubmit} className="grid gap-5">
        <div className="grid gap-1.5">
          <label htmlFor="recover-email" className="text-sm font-semibold">Correo electrónico</label>
          <input
            id="recover-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            autoComplete="email"
            required
            className={fieldClass}
          />
        </div>
        <FormError message={error} />
        <button type="submit" disabled={sending} className={primaryButtonClass}>
          {sending ? "Enviando…" : "Mandarme el enlace"}
        </button>
        <Link to="/login" className={secondaryButtonClass}>Volver</Link>
      </form>
    </AuthCard>
  )
}
