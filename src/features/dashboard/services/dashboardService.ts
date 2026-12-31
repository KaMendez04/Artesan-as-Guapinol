import { supabase } from "@/lib/supabase"
import { asUtc } from "@/shared/utils/dbDate"
import { fetchLinesOfSales } from "@/features/sales/services/saleLine.service"
import { startOfYear, endOfYear, eachMonthOfInterval, format, isSameMonth } from "date-fns"
import { es } from "date-fns/locale"
import { OTHERS, type DashboardStats, type MonthlySale, type TopProduct } from "../types/dashboard.types"

const TOP_COUNT = 5

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date()
  const start = startOfYear(now)
  const end = endOfYear(now)

  // 1. Obtener Ventas Mensuales (Agrupadas por mes)
  const { data: sales, error: salesError } = await supabase
    .from("Sale")
    .select("idSale, subtotal, dateSale")
    .gte("dateSale", start.toISOString())
    .lte("dateSale", end.toISOString())

  if (salesError) throw salesError

  const months = eachMonthOfInterval({ start, end })
  const monthlySales: MonthlySale[] = months.map(month => {
    const monthSales = (sales ?? []).filter(s => isSameMonth(new Date(asUtc(s.dateSale)), month))
    const total = monthSales.reduce((acc, s) => acc + Number(s.subtotal || 0), 0)
    
    return {
      name: format(month, "MMM", { locale: es }),
      sales: total
    }
  })

  // 2. Lo más vendido este año, por categoría
  const saleIds = (sales ?? []).map(s => s.idSale)
  const lines = await fetchLinesOfSales(saleIds)

  const { data: categories } = await supabase.from("Category").select("idCategory, name")
  const catMap = new Map(categories?.map(c => [c.idCategory, c.name]))

  const catTotals = new Map<number, number>()
  lines.forEach(line => {
    const current = catTotals.get(line.idCategory) || 0
    catTotals.set(line.idCategory, current + Number(line.subtotal))
  })

  const ranking: TopProduct[] = Array.from(catTotals.entries())
    .map(([id, total]) => ({
      name: catMap.get(id) || "Otros",
      value: total
    }))
    .sort((a, b) => b.value - a.value)

  // Lo que no cabe se junta en "Otras", para que el total sea el del año completo.
  const topProducts = ranking.slice(0, TOP_COUNT)
  const rest = ranking.slice(TOP_COUNT).reduce((acc, c) => acc + c.value, 0)
  if (rest > 0) topProducts.push({ name: OTHERS, value: rest })

  return {
    year: now.getFullYear(),
    monthlySales,
    topProducts
  }
}
