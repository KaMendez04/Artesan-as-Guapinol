import { useState } from "react"
import { cardClass } from "@/shared/components/ui/field"
import { cn } from "@/shared/utils"
import { compactColones } from "@/shared/utils/chart"
import { formatColones } from "@/shared/utils/money"
import { pointTitle } from "../utils/period"
import type { FlowChartPoint, ReportFilterMode } from "../types/reports.types"

interface SalesChartProps {
  data: FlowChartPoint[]
  mode: ReportFilterMode
}

/** Cuánto se vendió en cada parte del periodo. Tocar una barra muestra su detalle; empieza en la mejor. */
export function SalesChart({ data, mode }: SalesChartProps) {
  const max = Math.max(...data.map((d) => d.income))
  const best = data.findIndex((d) => d.income === max)
  const [picked, setPicked] = useState<number | null>(null)
  const selected = picked ?? best
  const point = data[selected]

  return (
    <section data-tour="grafica-reporte" className={cn(cardClass, "min-w-0 p-5")}>
      <h2 className="text-base font-semibold">{mode === "week" ? "Tus días" : "Tus semanas"}</h2>
      <div aria-live="polite" className="mt-1 text-sm text-muted-foreground">
        <p className="first-letter:uppercase">
          {pointTitle(point, mode)}
          {selected === best && max > 0 && <span className="font-semibold text-brand"> · {mode === "week" ? "el mejor" : "la mejor"}</span>}
        </p>
        <p>
          Vendiste <b className="text-foreground">{formatColones(point.income)}</b>
          {point.expenses > 0 && <> y gastaste <b className="text-foreground">{formatColones(point.expenses)}</b></>}
        </p>
      </div>
      <div className="mt-4 flex h-52 gap-1.5 sm:gap-3">
        {data.map((d, i) => (
          <button
            key={d.fullDate}
            type="button"
            aria-pressed={i === selected}
            aria-label={`${pointTitle(d, mode)}: ${formatColones(d.income)}`}
            onClick={() => setPicked(i)}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          >
            {d.income > 0 && <span className={cn("text-xs whitespace-nowrap", i === selected && "font-bold")}>{compactColones(d.income)}</span>}
            <span
              className="w-full max-w-14 rounded-t-lg transition-colors"
              style={{
                height: `${max > 0 ? Math.max((d.income / max) * 70, 2) : 2}%`,
                background: i === selected ? "var(--chart-1)" : "color-mix(in oklab, var(--chart-1) 35%, var(--card))",
              }}
            />
            <span className={cn("text-xs whitespace-nowrap", i === selected ? "font-bold" : "text-muted-foreground")}>{d.label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
