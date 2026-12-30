import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { hasStoredSession, supabase } from "@/lib/supabase"
import { BrandSplash } from "@/shared/components/BrandSplash"

/** Solo deja pasar si hay sesión. Funciona también sin internet. */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"checking" | "in" | "out">("checking")

  useEffect(() => {
    let active = true

    hasStoredSession().then((stored) => {
      if (active) setStatus(stored ? "in" : "out")
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      // Sin señal Supabase puede avisar "sin sesión" al iniciar; solo cuenta una salida real.
      if (active && event === "SIGNED_OUT") setStatus("out")
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (status === "checking") return <BrandSplash />
  if (status === "out") return <Navigate to="/login" replace />
  return <>{children}</>
}
