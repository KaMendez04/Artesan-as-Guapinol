import { supabase } from "@/lib/supabase"
import { APP_CONFIG } from "@/shared/constants/config"

export const MIN_PASSWORD_LENGTH = 6

/** Traduce los errores de Supabase a algo que la persona pueda resolver. */
export function authErrorMessage(error: unknown): string {
  const { code, message = "" } = (error ?? {}) as { code?: string; message?: string }

  if (code === "invalid_credentials") return "El correo o la contraseña no coinciden."
  if (code === "email_not_confirmed") return "Falta confirmar el correo. Revisá tu bandeja de entrada."
  if (code === "same_password") return "La contraseña nueva tiene que ser distinta a la actual."
  if (code === "weak_password") return "Esa contraseña es muy fácil de adivinar. Probá con una más larga."
  if (code?.startsWith("over_")) return "Hiciste muchos intentos. Esperá unos minutos y probá otra vez."
  if (/fetch|network/i.test(message)) return "No hay internet. Revisá tu conexión e intentá otra vez."
  return "Algo salió mal. Intentá otra vez."
}

/** Devuelve qué está mal con la contraseña nueva, o null si está bien. */
export function validateNewPassword(password: string, repeat: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Usá al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  if (password !== repeat) return "Las dos contraseñas no son iguales."
  return null
}

export async function sendRecoveryEmail(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${APP_CONFIG.PROD_URL}/nueva-contrasena`,
  })
  if (error) throw error
}

export async function setNewPassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

/** Cambia la contraseña comprobando primero la actual. */
export async function changePassword(current: string, next: string) {
  const { data: { session } } = await supabase.auth.getSession()
  const email = session?.user.email
  if (!email) throw new Error("network")

  const { error } = await supabase.auth.signInWithPassword({ email, password: current })
  if (error) throw error
  await setNewPassword(next)
}
