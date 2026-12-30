import type { LucideIcon } from "lucide-react"
import { cn } from "@/shared/utils"

interface IconActionProps {
  icon: LucideIcon
  /** No se ve, pero lo leen los lectores de pantalla y sale al dejar el mouse encima. */
  label: string
  onClick: () => void
  /** La guía de la pantalla explica qué hace el botón. */
  tourId: string
  primary?: boolean
}

/** Botón de solo ícono, del mismo alto que el buscador. */
export function IconAction({ icon: Icon, label, onClick, tourId, primary }: IconActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      data-tour={tourId}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl transition active:scale-95",
        primary ? "size-13 bg-brand text-brand-foreground hover:bg-brand-strong" : "size-12 border border-border bg-card text-brand hover:bg-muted"
      )}
    >
      <Icon className={primary ? "size-6" : "size-5"} />
    </button>
  )
}
