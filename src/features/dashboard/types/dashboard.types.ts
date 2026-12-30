/** Nombre del grupo que junta lo que no cabe en el gráfico. */
export const OTHERS = "Otras"

export interface MonthlySale {
  name: string
  sales: number
}

export interface TopProduct {
  name: string
  value: number
}

export interface DashboardStats {
  year: number
  monthlySales: MonthlySale[]
  topProducts: TopProduct[]
}
