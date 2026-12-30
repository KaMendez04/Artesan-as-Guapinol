import { formatColones } from "@/shared/utils/money"

interface ChartTooltipProps {
  /** Recharts completa estos tres solo. */
  active?: boolean
  label?: string
  payload?: readonly { dataKey?: unknown; value?: unknown; color?: string }[]
  names: Record<string, string>
}

/** Cuadrito que sale al tocar una barra. */
export function ChartTooltip({ active, label, payload, names }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="grid gap-1 rounded-xl border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg">
      <p className="font-semibold">{label}</p>
      {payload.map((item) => {
        const key = String(item.dataKey)
        return (
          <p key={key} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: item.color }} />
            {names[key]} <b className="ml-auto pl-2">{formatColones(Number(item.value))}</b>
          </p>
        )
      })}
    </div>
  )
}
