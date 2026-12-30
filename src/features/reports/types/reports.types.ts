export type ReportFilterMode = "week" | "month"

export interface ReportFilters {
  mode: ReportFilterMode
  date: Date
}

export interface FlowChartPoint {
  label: string
  fullDate: string
  income: number
  expenses: number
}

export interface CategorySale {
  idCategory: number
  name: string
  quantity: number
  total: number
}

export interface FlowReportSummary {
  totalIncome: number
  totalExpenses: number
  balance: number
  chartData: FlowChartPoint[]
  categorySales: CategorySale[]
}
