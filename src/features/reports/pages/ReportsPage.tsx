import { useState } from "react"
import { ChartColumn } from "lucide-react"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { DownloadReportButton } from "../components/DownloadReportButton"
import { ReportFilters } from "../components/ReportFilters"
import { ReportTicket } from "../components/ReportTicket"
import { SalesChart } from "../components/SalesChart"
import { useSalesReport } from "../hooks/useSalesReport"
import { periodTitle } from "../utils/period"
import type { ReportFilters as IReportFilters } from "../types/reports.types"

export default function ReportsPage() {
  const [filters, setFilters] = useState<IReportFilters>(() => ({ mode: "month", date: new Date() }))
  const { data, isLoading, isError } = useSalesReport(filters)
  const periodKey = `${filters.mode}-${filters.date.toDateString()}`
  const isEmpty = !!data && data.totalIncome === 0 && data.totalExpenses === 0

  useTour("reportes", !isLoading)

  return (
    <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
      <PageHeader title="Reportes" subtitle="Cómo va tu negocio" tour="reportes">
        {data && !isEmpty && <DownloadReportButton filters={filters} report={data} />}
      </PageHeader>
      <ReportFilters filters={filters} onFiltersChange={setFilters} />

      {isError && (
        <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
          No se pudo cargar el reporte. Revisá el internet.
        </p>
      )}
      {isLoading && (
        <>
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </>
      )}
      {isEmpty && (
        <EmptyState icon={ChartColumn} title="No hay nada anotado" description="En estas fechas no hubo ventas ni compras. Tocá otra fecha arriba para verla." />
      )}
      {data && !isEmpty && (
        <>
          <ReportTicket key={`tiquete-${periodKey}`} title={periodTitle(filters)} {...data} />
          {data.totalIncome > 0 && <SalesChart key={`grafica-${periodKey}`} data={data.chartData} mode={filters.mode} />}
        </>
      )}
    </div>
  )
}
