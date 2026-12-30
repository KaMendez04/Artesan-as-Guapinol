import { useState } from "react"
import { formatColones } from "@/shared/utils/money"
import { cn } from "@/shared/utils"
import { chartColor } from "@/shared/utils/chart"
import type { FlowReportSummary } from "../types/reports.types"

const INITIAL_COUNT = 5

const itemColor = (index: number) => (index < INITIAL_COUNT ? chartColor(index) : "var(--chart-other)")

/** Línea de corte con las muescas a los lados, como en un tiquete. */
function Cut() {
  const notch = "absolute top-1/2 size-6 -translate-y-1/2 rounded-full border border-border bg-background"
  return (
    <div aria-hidden className="relative h-6">
      <span className={cn(notch, "-left-[13px] [clip-path:inset(0_0_0_12px)]")} />
      <span className={cn(notch, "-right-[13px] [clip-path:inset(0_12px_0_0)]")} />
      <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-border" />
    </div>
  )
}

function Line({ label, value }: { label: React.ReactNode; value: string }) {
  return (
    <div className="flex items-end gap-2 text-sm">
      <dt className="min-w-0 break-words">{label}</dt>
      <span aria-hidden className="mb-1.5 min-w-4 flex-1 border-b-2 border-dotted border-border" />
      <dd className="font-bold whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  )
}

/** El reporte como un tiquete: lo que quedó, de dónde salió y qué se vendió. */
export function ReportTicket({ title, totalIncome, totalExpenses, balance, categorySales }: FlowReportSummary & { title: string }) {
  const [showAll, setShowAll] = useState(false)
  const itemsTotal = categorySales.reduce((acc, item) => acc + item.total, 0)
  const lost = balance < 0

  return (
    <section data-tour="resumen-reporte" className="rounded-[1.25rem] border border-border bg-card">
      <div className="px-5 pt-6 pb-3 text-center">
        <h2 className="mb-3 text-lg font-bold first-letter:uppercase">{title}</h2>
        <p className="text-sm text-muted-foreground">{lost ? "Gastaste de más" : "Te quedó"}</p>
        <p className={cn("text-5xl font-bold tracking-tight break-words", lost ? "text-red-700 dark:text-red-300" : "text-brand")}>
          {formatColones(Math.abs(balance))}
        </p>
      </div>

      <Cut />

      <dl className="grid gap-3 px-5 py-3">
        <Line label="Vendiste" value={formatColones(totalIncome)} />
        <Line label="Gastaste en materiales" value={totalExpenses > 0 ? `− ${formatColones(totalExpenses)}` : formatColones(0)} />
      </dl>

      {categorySales.length > 0 && (
        <>
          <Cut />
          <div className="px-5 pt-3 pb-5">
            <h2 className="text-base font-semibold">Qué vendiste</h2>
            <div aria-hidden className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded-full">
              {categorySales.map((item, i) => (
                <span key={item.idCategory} style={{ width: `${itemsTotal > 0 ? (item.total / itemsTotal) * 100 : 0}%`, background: itemColor(i) }} />
              ))}
            </div>
            <dl className="mt-4 grid gap-3">
              {(showAll ? categorySales : categorySales.slice(0, INITIAL_COUNT)).map((item, i) => (
                <Line
                  key={item.idCategory}
                  label={
                    <>
                      <span aria-hidden className="mr-2 inline-block size-3 rounded-full" style={{ background: itemColor(i) }} />
                      <span className="text-muted-foreground">{item.quantity} ×</span> {item.name}
                    </>
                  }
                  value={formatColones(item.total)}
                />
              ))}
            </dl>
            {categorySales.length > INITIAL_COUNT && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 min-h-11 w-full text-sm font-semibold text-brand">
                {showAll ? "Ver menos" : `Ver ${categorySales.length - INITIAL_COUNT} más`}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}
