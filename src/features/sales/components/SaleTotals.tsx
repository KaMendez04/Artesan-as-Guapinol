import { ChevronDown } from "lucide-react"
import { heroClass } from "@/shared/components/ui/field"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"

interface SaleTotalsProps {
  totals: { subtotal: number; deben: number; total: number; efectivo: number; sinpe: number }
}

function Row({ label, value, className }: { label: string; value: number; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3 text-sm", className)}>
      <dt>{label}</dt>
      <dd className="font-bold whitespace-nowrap tabular-nums">{formatColones(value)}</dd>
    </div>
  )
}

/** El total vendido siempre a la vista; el detalle se despliega al tocarlo. */
export function SaleTotals({ totals }: SaleTotalsProps) {
  return (
    <details data-tour="resumen-venta" className={cn(heroClass, "group")}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-sm text-muted-foreground">Total vendido</span>
          <span className="block text-4xl font-bold tracking-tight">{formatColones(totals.subtotal)}</span>
        </span>
        <span className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-brand">
          <span className="group-open:hidden">Ver más</span>
          <span className="hidden group-open:inline">Ver menos</span>
          <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <dl className="grid gap-3 mx-5 border-t border-foreground/15 py-4">
        <Row label="Deben (fiado)" value={totals.deben} className="text-red-700 dark:text-red-300" />
        <Row label="Ganancia total" value={totals.total} className="text-brand" />
        <Row label="Efectivo" value={totals.efectivo} className="border-t border-foreground/15 pt-3" />
        <Row label="SINPE" value={totals.sinpe} />
      </dl>
    </details>
  )
}
