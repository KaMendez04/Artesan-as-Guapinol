import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartTooltip } from "@/shared/components/ui/chart-tooltip"
import { cardClass } from "@/shared/components/ui/field"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { cn } from "@/shared/utils"
import { axisProps, chartColor, compactColones } from "@/shared/utils/chart"
import type { MonthlySale } from "../types/dashboard.types"

interface DashboardSalesChartProps {
  year: number
  data: MonthlySale[]
  isLoading?: boolean
}

export function DashboardSalesChart({ year, data, isLoading }: DashboardSalesChartProps) {
  if (isLoading) return <Skeleton className="h-80 rounded-2xl lg:col-span-4" />

  return (
    <section className={cn(cardClass, "min-w-0 p-4 lg:col-span-4")}>
      <h2 className="text-base font-semibold">Ventas de {year}, mes a mes</h2>
      <div className="mt-3 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="name" {...axisProps} dy={6} />
            <YAxis {...axisProps} width={56} tickFormatter={compactColones} />
            <Tooltip cursor={{ fill: "var(--border)", opacity: 0.4 }} content={<ChartTooltip names={{ sales: "Vendido" }} />} />
            <Bar dataKey="sales" radius={[6, 6, 0, 0]} maxBarSize={24}>
              {data.map((month, i) => <Cell key={month.name} fill={chartColor(i)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
