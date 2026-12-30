import { ArrowLeft, HelpCircle } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { getParentRoute } from "@/shared/navigation/parentRoute"
import { startTour } from "@/shared/tour/tour"
import { cn } from "@/shared/utils"
import type { TourName } from "@/shared/tour/tours"

interface PageHeaderProps {
  title: string
  subtitle?: string
  tour?: TourName
  /** Botones extra a la derecha, como el de filtros */
  children?: React.ReactNode
}

const iconButton =
  "flex size-12 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted active:scale-90"

/** Encabezado igual en todas las pantallas: volver, título y ayuda. */
export function PageHeader({ title, subtitle, tour, children }: PageHeaderProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const parent = getParentRoute(pathname)

  return (
    <div className="flex items-center gap-3">
      {parent && (
        <button type="button" onClick={() => navigate(parent)} className={cn(iconButton, "-ml-3")} aria-label="Volver">
          <ArrowLeft className="size-6" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-3xl font-bold tracking-tight break-words text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
      {tour && <button
        type="button"
        onClick={() => startTour(tour)}
        className={cn(iconButton, "-mr-2")}
        aria-label="Explicame esta pantalla"
        data-tour="ayuda"
      >
        <HelpCircle className="size-6" />
      </button>}
    </div>
  )
}
