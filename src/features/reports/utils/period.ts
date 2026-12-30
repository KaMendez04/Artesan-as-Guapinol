import { addDays, endOfMonth, endOfWeek, format, isSameMonth, min, parseISO, startOfMonth, startOfWeek } from "date-fns"
import { es } from "date-fns/locale"
import type { FlowChartPoint, ReportFilterMode, ReportFilters } from "../types/reports.types"

export function periodRange({ mode, date }: ReportFilters) {
  return mode === "month"
    ? { start: startOfMonth(date), end: endOfMonth(date) }
    : { start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) }
}

/** "diciembre 2026" o "28 de diciembre al 3 de enero" */
export function periodTitle(filters: ReportFilters) {
  if (filters.mode === "month") return format(filters.date, "MMMM yyyy", { locale: es })
  const { start, end } = periodRange(filters)
  const startText = format(start, isSameMonth(start, end) ? "d" : "d 'de' MMMM", { locale: es })
  return `${startText} al ${format(end, "d 'de' MMMM", { locale: es })}`
}

/** Un punto de la gráfica: "lunes 28 de diciembre" o "Del 1 al 7 de diciembre" */
export function pointTitle({ fullDate }: FlowChartPoint, mode: ReportFilterMode) {
  const start = parseISO(fullDate)
  if (mode === "week") return format(start, "EEEE d 'de' MMMM", { locale: es })
  const end = min([addDays(start, 6), endOfMonth(start)])
  const month = format(start, "MMMM", { locale: es })
  return start.getDate() === end.getDate() ? `${start.getDate()} de ${month}` : `Del ${start.getDate()} al ${end.getDate()} de ${month}`
}
