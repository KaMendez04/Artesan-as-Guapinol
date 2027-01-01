import { useState } from "react"
import { ChevronRight, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { sileo } from "sileo"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { cardClass, dangerButtonClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"
import { SaleLineDialog } from "../components/SaleLineDialog"
import { SaleTotals } from "../components/SaleTotals"
import { useDeleteSale } from "../hooks/useDeleteSale"
import { useSaleDetailData } from "../hooks/useSaleDetailData"
import type { SaleLine } from "../services/saleLine.service"
import { formatSaleDate } from "../utils/date"

function paymentLabel(line: SaleLine) {
  if (line.oweMoney) return "Fiado"
  return line.sinpe ? "SINPE" : "Efectivo"
}

export default function SaleDetailPage() {
  const navigate = useNavigate()
  const { mutate: deleteSale, isPending: deleting } = useDeleteSale()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const {
    idSale, sale, validCategories, placeName, totals, categoryNameById,
    orderedLines, paginatedLines, currentPage, setCurrentPage, totalPages,
    linesLoading, linesPaused, linesError, refetchLines,
  } = useSaleDetailData()

  // Sin artículos en pantalla no siempre significa que la venta esté vacía.
  const noLines = orderedLines.length === 0
  const linesFailed = noLines && (!!linesError || linesPaused)

  const [dialog, setDialog] = useState<{ open: boolean; line: SaleLine | null; key: number }>({
    open: false,
    line: null,
    key: 0,
  })

  useTour("venta", !!sale)

  const openDialog = (line: SaleLine | null) => {
    // Los que aún no se envían tienen un número temporal negativo.
    if (line && line.idSaleLine < 0) {
      sileo.info({ title: "Todavía no se ha enviado", description: "Lo podrás editar cuando vuelva el internet." })
      return
    }
    setDialog((d) => ({ open: true, line, key: d.key + 1 }))
  }

  const handleDelete = () =>
    deleteSale(idSale, {
      onSuccess: () => {
        sileo.success({ title: "Venta borrada" })
        navigate("/app/ventas", { replace: true })
      },
      onError: () => {
        setConfirmDelete(false)
        sileo.error({ title: "No se pudo borrar", description: "Revisá el internet e intentá otra vez." })
      },
    })

  return (
    <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
      <PageHeader title={placeName} subtitle={sale ? formatSaleDate(sale.dateSale) : undefined} tour="venta" />

      {!linesFailed && !(noLines && linesLoading) && <SaleTotals totals={totals} />}

      <button type="button" onClick={() => openDialog(null)} data-tour="agregar-articulo" className={primaryButtonClass}>
        <Plus className="size-5" />
        Agregar artículo
      </button>

      {noLines && linesLoading ? (
        <Skeleton className="h-48 rounded-2xl" />
      ) : linesFailed ? (
        <section className={cn(cardClass, "grid justify-items-center gap-3 p-5 text-center")}>
          <p className="text-sm font-semibold">No se pudieron cargar los artículos</p>
          <p className="text-xs break-all text-muted-foreground">
            {(linesError as { message?: string } | null)?.message ?? "El teléfono cree que no hay internet."}
          </p>
          <button type="button" onClick={() => refetchLines()} className={secondaryButtonClass}>Intentar otra vez</button>
        </section>
      ) : noLines ? (
        <EmptyState icon={ShoppingBag} title="Todavía no hay artículos" description="Agregá lo que vendiste en este lugar." />
      ) : (
        <ul data-tour="articulos-venta" className={cn(cardClass, "divide-y divide-border overflow-hidden")}>
          {paginatedLines.map((line) => (
            <li key={line.idSaleLine}>
              <button
                type="button"
                onClick={() => openDialog(line)}
                className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold text-brand">
                  {line.qty}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold break-words">
                    {categoryNameById.get(line.idCategory) ?? "Artículo"}
                  </span>
                  <span className={cn("text-xs", line.oweMoney ? "font-semibold text-red-700 dark:text-red-300" : "text-muted-foreground")}>
                    {paymentLabel(line)}
                  </span>
                </span>
                <span className="text-sm font-bold whitespace-nowrap tabular-nums">{formatColones(line.subtotal)}</span>
                <ChevronRight className="size-5 shrink-0 opacity-40" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AppPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      {sale && (
        <button type="button" onClick={() => setConfirmDelete(true)} data-tour="borrar-venta" className={dangerButtonClass}>
          <Trash2 className="size-5" />
          Borrar esta venta
        </button>
      )}

      <ConfirmModal
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onConfirm={handleDelete}
        title="¿Borrar esta venta?"
        description={`Se borra la venta de ${placeName}${orderedLines.length > 0 ? ` por ${formatColones(totals.subtotal)}, con todos sus artículos` : ""}. Esto no se puede deshacer.`}
        confirmText="Sí, borrar"
        isLoading={deleting}
      />

      <SaleLineDialog
        key={dialog.key}
        open={dialog.open}
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
        idSale={idSale}
        categories={validCategories}
        line={dialog.line}
      />
    </div>
  )
}
