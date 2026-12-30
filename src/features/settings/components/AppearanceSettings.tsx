import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"
import { useTheme } from "@/shared/components/theme-provider"
import { ThemePreview } from "./ThemeCard"

/** El tema actual; al tocarlo abre la galería. */
export function AppearanceSettings() {
  const { theme } = useTheme()

  return (
    <Link to="/app/ajustes/temas" data-tour="apariencia" className="flex items-center gap-4 p-4 transition hover:bg-muted">
      <ThemePreview theme={theme} className="w-24 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{theme.label}</span>
        <span className="block text-xs text-muted-foreground">Cambiá los colores o hacé tu propio tema</span>
      </span>
      <ChevronRight className="size-5 shrink-0 opacity-50" />
    </Link>
  )
}
