import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Preferences } from "@capacitor/preferences"
import { Capacitor } from "@capacitor/core"
import { hasStoredSession, supabase } from "@/lib/supabase"
import { BrandSplash } from "@/shared/components/BrandSplash"
import { fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { AuthCard, FormError } from "../components/AuthCard"
import { PasswordInput } from "../components/PasswordInput"
import { authErrorMessage } from "../services/auth.service"

const isNative = Capacitor.isNativePlatform()

async function readPreference(key: string) {
  return isNative ? (await Preferences.get({ key })).value : localStorage.getItem(key)
}

async function savePreference(key: string, value: string | null) {
  if (value === null) {
    if (isNative) await Preferences.remove({ key })
    else localStorage.removeItem(key)
    return
  }
  if (isNative) await Preferences.set({ key, value })
  else localStorage.setItem(key, value)
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [view, setView] = useState<"checking" | "form" | "welcome">("checking")

  useEffect(() => {
    let active = true
    const init = async () => {
      const [savedEmail, remembered] = await Promise.all([
        readPreference("savedEmail"),
        readPreference("rememberMe"),
      ])
      const canEnter = Boolean(remembered) && (await hasStoredSession())
      if (!active) return
      if (savedEmail) setEmail(savedEmail)
      setView(canEnter ? "welcome" : "form")
    }
    init().catch(() => active && setView("form"))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (view !== "welcome") return
    const timer = setTimeout(() => navigate("/app", { replace: true }), 1000)
    return () => clearTimeout(timer)
  }, [view, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (loginError) {
      setError(authErrorMessage(loginError))
      setLoading(false)
      return
    }

    await savePreference("rememberMe", rememberMe ? "true" : null)
    await savePreference("savedEmail", rememberMe ? email.trim() : null)
    setView("welcome")
  }

  if (view === "checking") return <BrandSplash />
  if (view === "welcome") return <BrandSplash title="¡Bienvenido!" />

  return (
    <AuthCard title="Iniciar sesión">
      <form onSubmit={handleLogin} className="grid gap-5">
        <div className="grid gap-1.5">
          <label htmlFor="email" className="text-sm font-semibold">Correo electrónico</label>
          <input
            id="email"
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

        <PasswordInput
          id="password"
          label="Contraseña"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="size-6 accent-brand"
          />
          Recordarme en este teléfono
        </label>

        <FormError message={error} />

        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Entrando…" : "Entrar"}
        </button>

        <Link
          to="/recuperar"
          state={{ email }}
          className="flex min-h-11 items-center justify-center text-sm font-semibold text-brand underline underline-offset-4"
        >
          Olvidé mi contraseña
        </Link>
      </form>
    </AuthCard>
  )
}
