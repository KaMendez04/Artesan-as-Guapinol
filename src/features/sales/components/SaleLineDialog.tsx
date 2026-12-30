import { useState } from "react"
import { Minus, Plus, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { chipClass, dangerButtonClass, fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { formatColones } from "@/shared/utils/money"
import { cn } from "@/shared/utils"
import { useSaleLineForm, type Payment } from "../hooks/useSaleLineForm"
import { useDeleteSaleLine, useInsertSaleLine, useUpdateSaleLine } from "../hooks/useSaleLine"
import type { SaleLine } from "../services/saleLine.service"

type Props = {
  open: boolean
  onClose: () => void
  idSale: string
  categories: { idCategory: number; name: string }[]
  /** Si viene, se edita; si no, se agrega uno nuevo. */
  line: SaleLine | null
}

const PAYMENTS: { id: Payment; label: string }[] = [
  { id: "efectivo", label: "Efectivo" },
  { id: "sinpe", label: "SINPE" },
  { id: "fiado", label: "Fiado" },
]

const stepButton =
  "flex size-12 shrink-0 items-center justify-center rounded-2xl border border-input disabled:opacity-40"

const showError = () =>
  sileo.error({ title: "No se guardó", description: "Revisá el internet e intentá otra vez." })

export function SaleLineDialog({ open, onClose, idSale, categories, line }: Props) {
  const form = useSaleLineForm(line)
  const insert = useInsertSaleLine(idSale)
  const update = useUpdateSaleLine(idSale)
  const remove = useDeleteSaleLine(idSale)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const saving = insert.isPending || update.isPending

  const handleSave = () => {
    const options = { onSuccess: onClose, onError: showError }
    if (line) update.mutate({ idSaleLine: line.idSaleLine, ...form.toPayload() }, options)
    else insert.mutate({ idSale, ...form.toPayload() }, options)
  }

  const handleDelete = () => {
    if (!line) return
    remove.mutate(line.idSaleLine, {
      onSuccess: () => {
        setConfirmDelete(false)
        onClose()
      },
      onError: () => sileo.error({ title: "No se pudo borrar", description: "Revisá el internet e intentá otra vez." }),
    })
  }

  return (
    <FormDialog open={open} onClose={onClose} title={line ? "Editar artículo" : "Agregar artículo"}>
      <div className="grid gap-5">
        <Field label="¿Qué vendiste?" htmlFor="line-category">
          <select
            id="line-category"
            value={form.idCategory}
            onChange={(e) => form.setCategory(e.target.value ? Number(e.target.value) : "")}
            className={fieldClass}
          >
            <option value="">Elegí un artículo</option>
            {categories.map((c) => (
              <option key={c.idCategory} value={c.idCategory}>{c.name}</option>
            ))}
          </select>
        </Field>

        <Field label="¿Cuántos?" htmlFor="line-qty">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => form.setQty(form.qty - 1)} disabled={form.qty <= 1} aria-label="Quitar uno" className={stepButton}>
              <Minus className="size-6" />
            </button>
            <input
              id="line-qty"
              inputMode="numeric"
              value={form.qty}
              onChange={(e) => form.setQty(Number(e.target.value.replace(/\D/g, "")))}
              onFocus={(e) => e.target.select()}
              className={cn(fieldClass, "text-center text-lg font-bold")}
            />
            <button type="button" onClick={() => form.setQty(form.qty + 1)} aria-label="Agregar uno" className={stepButton}>
              <Plus className="size-6" />
            </button>
          </div>
        </Field>

        {form.idCategory !== "" && (form.loadingPrices || form.prices.length > 0) && (
          <Field label="Precio de cada uno">
            {form.loadingPrices ? (
              <p className="text-sm text-muted-foreground">Buscando precios…</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {form.prices.map((p) => (
                  <button key={p} type="button" onClick={() => form.setPrice(p)} aria-pressed={form.price === p} className={chipClass(form.price === p)}>
                    {formatColones(p)}
                  </button>
                ))}
              </div>
            )}
          </Field>
        )}

        <Field label="Total" htmlFor="line-total" hint="lo podés cambiar">
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold">₡</span>
            <input
              id="line-total"
              inputMode="numeric"
              value={form.totalText}
              onChange={(e) => form.setTotal(e.target.value)}
              placeholder="0"
              className={cn(fieldClass, "pl-10 text-lg font-bold")}
            />
          </div>
        </Field>

        <Field label="¿Cómo pagaron?">
          <div className="grid grid-cols-3 gap-2">
            {PAYMENTS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => form.setPayment(id)}
                aria-pressed={form.payment === id}
                className={cn(chipClass(form.payment === id), "justify-center rounded-2xl px-2")}
              >
                {label}
              </button>
            ))}
          </div>
        </Field>

        <button type="button" onClick={handleSave} disabled={!form.canSave || saving} className={primaryButtonClass}>
          {saving ? "Guardando…" : "Guardar"}
        </button>

        {line && (
          <button type="button" onClick={() => setConfirmDelete(true)} className={dangerButtonClass}>
            <Trash2 className="size-5" />
            Borrar artículo
          </button>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onConfirm={handleDelete}
        title="¿Borrar este artículo?"
        description="Se quita de la venta. Esta acción no se puede deshacer."
        confirmText="Sí, borrar"
        isLoading={remove.isPending}
      />
    </FormDialog>
  )
}
