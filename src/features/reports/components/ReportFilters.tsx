import { useEffect, useMemo, useRef } from "react"
import { addDays, format, startOfMonth, startOfWeek, subMonths, subWeeks } from "date-fns"
import { es } from "date-fns/locale"
import { cn } from "@/shared/utils"
import type { ReportFilterMode, ReportFilters as IReportFilters } from "../types/reports.types"

interface ReportFiltersProps {
  filters: IReportFilters
  onFiltersChange: (filters: IReportFilters) => void
}

const MODES: { id: ReportFilterMode; label: string }[] = [
  { id: "month", label: "Por mes" },
  { id: "week", label: "Por semana" },
]

const MONTHS = 36
const WEEKS = 52

const text = (date: Date, pattern: string) => format(date, pattern, { locale: es }).replace(".", "")
const startOf = (mode: ReportFilterMode, date: Date) =>
  mode === "month" ? startOfMonth(date) : startOfWeek(date, { weekStartsOn: 1 })

/** Del más viejo al más nuevo. */
function getPeriods(mode: ReportFilterMode) {
  const current = startOf(mode, new Date())
  const count = mode === "month" ? MONTHS : WEEKS
  return Array.from({ length: count }, (_, i) => {
    const date = mode === "month" ? subMonths(current, count - 1 - i) : subWeeks(current, count - 1 - i)
    return mode === "month"
      ? { date, top: text(date, "MMM"), bottom: text(date, "yyyy"), label: text(date, "MMMM yyyy") }
      : { date, top: text(date, "d MMM"), bottom: `al ${text(addDays(date, 6), "d MMM")}`, label: `Semana del ${text(date, "d 'de' MMMM")}` }
  })
}

/** Se elige tocando el mes o la semana en la tira; empieza en lo más nuevo. */
export function ReportFilters({ filters, onFiltersChange }: ReportFiltersProps) {
  const { mode, date } = filters
  const periods = useMemo(() => getPeriods(mode), [mode])
  const selected = startOf(mode, date).getTime()
  const stripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const strip = stripRef.current
    if (strip) strip.scrollLeft = strip.scrollWidth
  }, [mode])

  return (
    <div data-tour="periodo" className="grid min-w-0 gap-3">
      <div className="flex gap-6 border-b border-border">
        {MODES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => mode !== id && onFiltersChange({ mode: id, date: new Date() })}
            className={cn(
              "-mb-px min-h-11 border-b-3 text-sm transition",
              mode === id ? "border-brand font-bold text-foreground" : "border-transparent font-medium text-muted-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div ref={stripRef} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4">
        {periods.map((period) => {
          const active = period.date.getTime() === selected
          return (
            <button
              key={period.date.getTime()}
              type="button"
              aria-pressed={active}
              aria-label={period.label}
              onClick={() => onFiltersChange({ mode, date: period.date })}
              className={cn(
                "grid min-h-16 min-w-17 shrink-0 content-center justify-items-center rounded-2xl px-3 transition active:scale-95",
                active ? "bg-brand text-brand-foreground" : "text-foreground hover:bg-muted"
              )}
            >
              <span className="text-base leading-tight font-bold first-letter:uppercase">{period.top}</span>
              <span className={cn("text-xs", !active && "text-muted-foreground")}>{period.bottom}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
