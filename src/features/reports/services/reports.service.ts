import { supabase } from "@/lib/supabase"
import { asUtc } from "@/shared/utils/dbDate"
import { fetchLinesOfSales } from "@/features/sales/services/saleLine.service"
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, isSameDay
} from "date-fns"
import { es } from "date-fns/locale"
import type { FlowReportSummary, FlowChartPoint, CategorySale } from "../types/reports.types"

export async function getFlowReport(date: Date, mode: "month" | "week"): Promise<FlowReportSummary> {
  const start = mode === "month" ? startOfMonth(date) : startOfWeek(date, { weekStartsOn: 1 })
  const end = mode === "month" ? endOfMonth(date) : endOfWeek(date, { weekStartsOn: 1 })

  const startStr = format(start, "yyyy-MM-dd")
  const endStr = format(end, "yyyy-MM-dd")

  // Ventas e ingresos
  const { data: sales, error: salesError } = await supabase
    .from("Sale")
    .select("idSale, subtotal, dateSale")
    .gte("dateSale", start.toISOString())
    .lte("dateSale", end.toISOString())
    .order("dateSale", { ascending: true })
  if (salesError) throw salesError

  // Compras / egresos
  const { data: purchases, error: purchasesError } = await supabase
    .from("Compras")
    .select("monto, fecha")
    .gte("fecha", startStr)
    .lte("fecha", endStr)
  if (purchasesError) throw purchasesError

  // Líneas de venta para categorías y productos
  const saleIds = (sales ?? []).map(s => s.idSale)
  let categorySales: CategorySale[] = []

  if (saleIds.length > 0) {
    const saleLines = await fetchLinesOfSales(saleIds)

    const { data: categories, error: catError } = await supabase
      .from("Category")
      .select("idCategory, name")
    if (catError) throw catError

    const catMap = new Map(categories?.map(c => [c.idCategory, c.name || "Sin nombre"]))
    const catTotals = new Map<number, CategorySale>()

    saleLines.forEach(line => {
      const current = catTotals.get(line.idCategory) ?? {
        idCategory: line.idCategory,
        name: catMap.get(line.idCategory) || "Desconocida",
        quantity: 0,
        total: 0,
      }
      current.quantity += Number(line.qty)
      current.total += Number(line.subtotal)
      catTotals.set(line.idCategory, current)
    })

    categorySales = Array.from(catTotals.values()).sort((a, b) => b.total - a.total)
  }

  // Datos del gráfico
  const interval = eachDayOfInterval({ start, end })

  const dailyData: FlowChartPoint[] = interval.map((day) => {
    const dateStr = format(day, "yyyy-MM-dd")
    const label = mode === "month" ? format(day, "d") : format(day, "EEE", { locale: es })

    const dayIncome = (sales ?? [])
      .filter(s => isSameDay(new Date(asUtc(s.dateSale)), day))
      .reduce((acc, s) => acc + Number(s.subtotal || 0), 0)

    const dayExpenses = (purchases ?? [])
      .filter(p => p.fecha === dateStr)
      .reduce((acc, p) => acc + Number(p.monto || 0), 0)

    return { label, fullDate: dateStr, income: dayIncome, expenses: dayExpenses }
  })

  // Para modo mes: agrupar por semana para legibilidad
  let chartData: FlowChartPoint[]
  if (mode === "month") {
    const weeks: FlowChartPoint[] = []
    for (let i = 0; i < dailyData.length; i += 7) {
      const chunk = dailyData.slice(i, i + 7)
      weeks.push({
        label: chunk.length > 1 ? `${chunk[0].label}–${chunk[chunk.length - 1].label}` : chunk[0].label,
        fullDate: chunk[0]?.fullDate ?? "",
        income: chunk.reduce((s, d) => s + d.income, 0),
        expenses: chunk.reduce((s, d) => s + d.expenses, 0),
      })
    }
    chartData = weeks
  } else {
    chartData = dailyData
  }

  const totalIncome = (sales ?? []).reduce((acc, s) => acc + Number(s.subtotal || 0), 0)
  const totalExpenses = (purchases ?? []).reduce((acc, p) => acc + Number(p.monto || 0), 0)

  return {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    chartData,
    categorySales,
  }
}
