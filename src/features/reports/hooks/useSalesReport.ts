import { useQuery } from "@tanstack/react-query"
import { getFlowReport } from "../services/reports.service"
import { periodRange } from "../utils/period"
import type { ReportFilters } from "../types/reports.types"

export function useSalesReport(filters: ReportFilters) {
  return useQuery({
    queryKey: ["flow-report", filters.mode, periodRange(filters).start.toDateString()],
    queryFn: () => getFlowReport(filters.date, filters.mode),
  })
}
