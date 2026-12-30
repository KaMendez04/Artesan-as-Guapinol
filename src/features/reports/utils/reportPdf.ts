import { jsPDF } from "jspdf"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { formatColones } from "@/shared/utils/money"
import type { FlowReportSummary, ReportFilters } from "../types/reports.types"
import { periodRange, periodTitle, pointTitle } from "./period"
import regularUrl from "../assets/Nunito-Regular.ttf"
import boldUrl from "../assets/Nunito-Bold.ttf"

// Medidas en milímetros, hoja tamaño carta
const MARGIN = 20
const BOTTOM = 24
const LINE = 5.5
const PADDING = 2.2

const INK = "#262626"
const SOFT = "#595959"
const BRAND = "#4a5d28"
const SHADE = "#f1f3ea"
const RULE = "#d4d8c8"

interface Column {
  title: string
  width: number
  align?: "right"
}

const longDate = (date: Date) => format(date, "d 'de' MMMM 'de' yyyy", { locale: es })
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
/** La letra del PDF no trae el espacio finito que se usa en pantalla. */
const money = (amount: number) => `${amount < 0 ? "−" : ""}${formatColones(Math.abs(amount)).replace(/\s/g, "\u00a0")}`

async function toBase64(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`No se pudo leer ${url}`)
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

async function loadLogo() {
  const image = new Image()
  image.src = "/logo-guapinol.webp"
  await image.decode()
  const canvas = document.createElement("canvas")
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext("2d")!
  context.fillStyle = "#fff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0)
  return { data: canvas.toDataURL("image/jpeg", 0.92), ratio: canvas.width / canvas.height }
}

export async function buildReportPdf(filters: ReportFilters, report: FlowReportSummary) {
  const [regular, bold, logo] = await Promise.all([toBase64(regularUrl), toBase64(boldUrl), loadLogo()])
  const doc = new jsPDF({ unit: "mm", format: "letter", compress: true })
  doc.addFileToVFS("Nunito-Regular.ttf", regular)
  doc.addFont("Nunito-Regular.ttf", "Nunito", "normal")
  doc.addFileToVFS("Nunito-Bold.ttf", bold)
  doc.addFont("Nunito-Bold.ttf", "Nunito", "bold")

  const right = doc.internal.pageSize.getWidth() - MARGIN
  const width = right - MARGIN
  const limit = doc.internal.pageSize.getHeight() - BOTTOM
  let y = MARGIN

  const style = (weight: "normal" | "bold", size: number, color = INK) => {
    doc.setFont("Nunito", weight)
    doc.setFontSize(size)
    doc.setTextColor(color)
  }
  const rule = (at: number, color = RULE, thickness = 0.2) => {
    doc.setDrawColor(color)
    doc.setLineWidth(thickness)
    doc.line(MARGIN, at, right, at)
  }

  const table = (title: string, columns: Column[], rows: string[][], total: string[]) => {
    const drawRow = (cells: string[], kind: "head" | "body" | "total") => {
      style(kind === "body" ? "normal" : "bold", kind === "head" ? 10 : 11, kind === "head" ? SOFT : INK)
      const texts = cells.map((cell, i) => doc.splitTextToSize(cell, columns[i].width - PADDING * 2) as string[])
      const height = Math.max(...texts.map((t) => t.length)) * LINE + PADDING * 2 - 1
      if (kind !== "head" && y + height > limit) {
        doc.addPage()
        y = MARGIN
        drawRow(columns.map((c) => c.title), "head")
        style(kind === "body" ? "normal" : "bold", 11)
      }
      if (kind === "total") {
        doc.setFillColor(SHADE)
        doc.rect(MARGIN, y, width, height, "F")
      }
      let x = MARGIN
      texts.forEach((text, i) => {
        const { width: cellWidth, align } = columns[i]
        text.forEach((line, n) =>
          doc.text(line, align ? x + cellWidth - PADDING : x + PADDING, y + PADDING + 3.6 + n * LINE, { align: align ?? "left" })
        )
        x += cellWidth
      })
      y += height
      rule(y, kind === "head" ? BRAND : RULE, kind === "head" ? 0.4 : 0.2)
    }

    // El título no queda solo al final de la hoja
    if (y + 34 > limit) {
      doc.addPage()
      y = MARGIN
    }
    style("bold", 13, BRAND)
    doc.text(title, MARGIN, y + 4)
    y += 8
    drawRow(columns.map((c) => c.title), "head")
    rows.forEach((row) => drawRow(row, "body"))
    drawRow(total, "total")
    y += 11
  }

  // Encabezado
  const logoHeight = 18
  const logoWidth = logoHeight * logo.ratio
  doc.addImage(logo.data, "JPEG", MARGIN, y, logoWidth, logoHeight)
  style("bold", 18, BRAND)
  doc.text("Artesanías Guapinol", right, y + 8, { align: "right" })
  style("normal", 12, SOFT)
  doc.text("Reporte de ventas y gastos", right, y + 15, { align: "right" })
  y += logoHeight + 4
  rule(y, BRAND, 0.6)
  y += 9

  const { start, end } = periodRange(filters)
  const now = new Date()
  const facts = [
    ["Periodo:", filters.mode === "month" ? capitalize(periodTitle(filters)) : "Semana"],
    ["Fechas:", `Del ${longDate(start)} al ${longDate(end)}`],
    ["Emitido:", `${longDate(now)}${now < end ? " (periodo en curso)" : ""}`],
  ]
  for (const [label, value] of facts) {
    style("bold", 11)
    doc.text(label, MARGIN, y)
    style("normal", 11)
    doc.text(value, MARGIN + 22, y)
    y += 6
  }
  y += 5

  table(
    "Resumen",
    [{ title: "Concepto", width: width - 50 }, { title: "Monto", width: 50, align: "right" }],
    [["Ventas", money(report.totalIncome)], ["Gastos en materiales", money(-report.totalExpenses)]],
    [report.balance < 0 ? "Pérdida del periodo" : "Ganancia del periodo", money(report.balance)]
  )

  if (report.categorySales.length > 0) {
    const total = report.categorySales.reduce((sum, item) => sum + item.total, 0)
    const quantity = report.categorySales.reduce((sum, item) => sum + item.quantity, 0)
    const share = (amount: number) => `${(total > 0 ? (amount / total) * 100 : 0).toFixed(1).replace(".", ",")} %`
    table(
      "Ventas por categoría",
      [
        { title: "Categoría", width: width - 94 },
        { title: "Cantidad", width: 24, align: "right" },
        { title: "Monto", width: 42, align: "right" },
        { title: "Porcentaje", width: 28, align: "right" },
      ],
      report.categorySales.map((item) => [item.name, String(item.quantity), money(item.total), share(item.total)]),
      ["Total", String(quantity), money(total), share(total)]
    )
  }

  table(
    filters.mode === "month" ? "Detalle por semana" : "Detalle por día",
    [
      { title: filters.mode === "month" ? "Semana" : "Día", width: width - 111 },
      { title: "Ventas", width: 37, align: "right" },
      { title: "Gastos", width: 37, align: "right" },
      { title: "Diferencia", width: 37, align: "right" },
    ],
    report.chartData.map((point) => [
      capitalize(pointTitle(point, filters.mode)),
      money(point.income),
      money(point.expenses),
      money(point.income - point.expenses),
    ]),
    ["Total", money(report.totalIncome), money(report.totalExpenses), money(report.balance)]
  )

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    rule(limit + 7)
    style("normal", 9, SOFT)
    doc.text("Artesanías Guapinol", MARGIN, limit + 12)
    doc.text(`Página ${page} de ${pages}`, right, limit + 12, { align: "right" })
  }

  doc.setProperties({ title: `Reporte de ventas y gastos, ${periodTitle(filters)}`, author: "Artesanías Guapinol" })
  return doc
}

export const reportFileName = (filters: ReportFilters) =>
  `Reporte ${filters.mode === "month" ? periodTitle(filters) : `semana ${format(periodRange(filters).start, "dd-MM-yyyy")}`}.pdf`
