import { endOfWeek, format, isSameMonth, startOfWeek } from "date-fns"
import { es } from "date-fns/locale"
import type { ReportFilters } from "../types/reports.types"

/** "diciembre 2026" o "28 de diciembre al 3 de enero" */
export function periodTitle({ mode, date }: ReportFilters) {
  if (mode === "month") return format(date, "MMMM yyyy", { locale: es })
  const start = startOfWeek(date, { weekStartsOn: 1 })
  const end = endOfWeek(date, { weekStartsOn: 1 })
  const startText = format(start, isSameMonth(start, end) ? "d" : "d 'de' MMMM", { locale: es })
  return `${startText} al ${format(end, "d 'de' MMMM", { locale: es })}`
}
