import { useState } from "react"
import { FileDown, Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { isPhoneApp, saveFileOnPhone } from "@/shared/utils/saveFile"
import type { FlowReportSummary, ReportFilters } from "../types/reports.types"

interface DownloadReportButtonProps {
  filters: ReportFilters
  report: FlowReportSummary
}

export function DownloadReportButton({ filters, report }: DownloadReportButtonProps) {
  const [working, setWorking] = useState(false)

  const download = async () => {
    setWorking(true)
    try {
      // Se carga solo al usarlo: pesa y casi nunca hace falta
      const { buildReportPdf, reportFileName } = await import("../utils/reportPdf")
      const doc = await buildReportPdf(filters, report)
      const name = reportFileName(filters)
      if (isPhoneApp()) {
        const saved = await saveFileOnPhone(name, doc.output("datauristring").split(",")[1])
        if (saved) sileo.success({ title: "Reporte guardado", description: "Está en la carpeta Documentos del teléfono." })
      } else {
        doc.save(name)
        sileo.success({ title: "Reporte descargado" })
      }
    } catch {
      sileo.error({ title: "No se pudo descargar", description: "Intentá otra vez." })
    } finally {
      setWorking(false)
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={working}
      aria-label="Descargar PDF"
      title="Descargar PDF"
      data-tour="descargar-reporte"
      className="-mr-3 flex size-12 shrink-0 items-center justify-center rounded-full text-brand transition hover:bg-muted active:scale-90"
    >
      {working ? <Loader2 className="size-6 animate-spin" /> : <FileDown className="size-6" />}
    </button>
  )
}
