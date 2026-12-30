import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { BrandSplash } from "@/shared/components/BrandSplash"

export default function GoodbyePage() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => navigate("/login", { replace: true }), 1500)
    return () => clearTimeout(timer)
  }, [navigate])

  return <BrandSplash title="¡Hasta pronto!" />
}
