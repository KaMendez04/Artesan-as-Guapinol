import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { cardClass } from "@/shared/components/ui/field"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { cn } from "@/shared/utils"
import { chartColor } from "@/shared/utils/chart"
import { formatColones } from "@/shared/utils/money"
import { OTHERS, type TopProduct } from "../types/dashboard.types"

interface DashboardTopProductsChartProps {
  year: number
  data: TopProduct[]
  isLoading?: boolean
}

const colorOf = (name: string, index: number) =>
  name === OTHERS ? "var(--chart-other)" : chartColor(index)

export function DashboardTopProductsChart({ year, data, isLoading }: DashboardTopProductsChartProps) {
  if (isLoading) return <Skeleton className="h-96 rounded-2xl lg:col-span-3" />

  const total = data.reduce((acc, item) => acc + item.value, 0)

  return (
    <section className={cn(cardClass, "min-w-0 p-4 lg:col-span-3")}>
      <h2 className="text-base font-semibold">Lo más vendido en {year}</h2>
      {total === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Todavía no hay ventas este año.</p>
      ) : (
        <>
          <div className="relative mt-2 h-60" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" innerRadius={78} outerRadius={112} startAngle={90} endAngle={-270} paddingAngle={2} stroke="none" isAnimationActive={false}>
                  {data.map((item, i) => <Cell key={item.name} fill={colorOf(item.name, i)} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs text-muted-foreground">Total {year}</span>
              <span className="text-xl font-bold">{formatColones(total)}</span>
            </div>
          </div>
          <ul className="mt-3 grid gap-2.5">
            {data.map((item, i) => (
              <li key={item.name} className="flex items-center gap-2.5 text-sm">
                <span className="size-3.5 shrink-0 rounded-full" style={{ background: colorOf(item.name, i) }} />
                <span className="min-w-0 flex-1 break-words">{item.name}</span>
                <span className="text-right whitespace-nowrap tabular-nums">
                  <b className="block">{formatColones(item.value)}</b>
                  <span className="block text-xs text-muted-foreground">{Math.round((item.value / total) * 100)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
