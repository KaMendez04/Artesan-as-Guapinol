const CHART_COLORS = 6

/** Colores de la paleta elegida (ver chartColors en themes.ts), siempre en el mismo orden. */
export const chartColor = (index: number) => `var(--chart-${(index % CHART_COLORS) + 1})`

/** Estilo común de los ejes: el color sale del tema claro u oscuro. */
export const axisProps = {
  axisLine: false,
  tickLine: false,
  tick: { fontSize: 14, fill: "var(--foreground)", opacity: 0.8 },
} as const

export const compactColones = (value: number) =>
  value >= 1_000_000 ? `₡${+(value / 1_000_000).toFixed(1)}M` : value >= 1000 ? `₡${Math.round(value / 1000)}k` : `₡${value}`
