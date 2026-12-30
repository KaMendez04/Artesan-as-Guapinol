import { SlidersHorizontal } from "lucide-react"
import { cardClass } from "@/shared/components/ui/field"
import { cn } from "@/shared/utils"

interface FilterButtonProps {
  open: boolean
  /** Hay algún filtro puesto: se marca con un punto aunque el panel esté cerrado. */
  active: boolean
  onClick: () => void
  tourId?: string
}

export function FilterButton({ open, active, onClick, tourId }: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={active ? "Filtros (hay uno puesto)" : "Filtros"}
      data-tour={tourId}
      className={cn(
        "relative flex size-12 shrink-0 items-center justify-center rounded-2xl border transition active:scale-95",
        open || active ? "border-brand bg-brand/10 text-brand" : "border-border bg-card text-foreground hover:bg-muted"
      )}
    >
      <SlidersHorizontal className="size-5" />
      {active && <span className="absolute -right-1 -top-1 size-3.5 rounded-full border-2 border-background bg-brand" />}
    </button>
  )
}

export function FilterPanel({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <div className={cn(cardClass, "grid gap-1 p-3 pb-1 animate-in fade-in slide-in-from-top-2 duration-200")}>
      {children}
      <button type="button" onClick={onClear} className="min-h-11 justify-self-center px-4 text-sm font-medium text-brand hover:underline">
        Limpiar filtros
      </button>
    </div>
  )
}
