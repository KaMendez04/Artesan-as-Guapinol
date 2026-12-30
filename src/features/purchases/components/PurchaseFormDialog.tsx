import { useState } from "react"
import { format } from "date-fns"
import { Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { DateField } from "@/shared/components/ui/date-field"
import { chipClass, dangerButtonClass, fieldClass, primaryButtonClass } from "@/shared/components/ui/field"
import { Field, FormDialog } from "@/shared/components/ui/form-dialog"
import { useCreatePurchase, useDeletePurchase, useTiendas, useUpdatePurchase } from "../hooks/usePurchase"
import type { Purchase } from "../types/purchase.types"

interface PurchaseFormDialogProps {
  open: boolean
  onClose: () => void
  purchase: Purchase | null
}

const MAX_SUGGESTIONS = 6

export function PurchaseFormDialog({ open, onClose, purchase }: PurchaseFormDialogProps) {
  const [tienda, setTienda] = useState(purchase?.tienda ?? "")
  const [monto, setMonto] = useState(purchase ? String(purchase.monto) : "")
  const [fecha, setFecha] = useState(purchase?.fecha ?? format(new Date(), "yyyy-MM-dd"))

  const { data: tiendas = [], refetch: refetchTiendas } = useTiendas()
  const create = useCreatePurchase()
  const update = useUpdatePurchase()
  const remove = useDeletePurchase()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const saving = create.isPending || update.isPending

  const query = tienda.trim().toLowerCase()
  const known = tiendas.find((t) => t.trim().toLowerCase() === query)
  const suggestions = known ? [] : tiendas.filter((t) => t.toLowerCase().includes(query)).slice(0, MAX_SUGGESTIONS)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Si ya existe escrita con otras mayúsculas, se usa la misma para no repetirla.
    const dto = { tienda: known ?? tienda.trim(), monto: Number(monto), fecha }
    const options = {
      onSuccess: () => {
        sileo.success({ title: purchase ? "Compra actualizada" : "Compra guardada" })
        refetchTiendas()
        onClose()
      },
      onError: () => sileo.error({ title: "No se guardó", description: "Revisá el internet e intentá otra vez." }),
    }
    if (purchase) update.mutate({ id: purchase.id, dto }, options)
    else create.mutate(dto, options)
  }

  const handleDelete = () => {
    if (!purchase) return
    remove.mutate(purchase.id, {
      onSuccess: () => {
        sileo.success({ title: "Compra borrada" })
        setConfirmDelete(false)
        onClose()
      },
      onError: () => {
        setConfirmDelete(false)
        sileo.error({ title: "No se pudo borrar", description: "Revisá el internet e intentá otra vez." })
      },
    })
  }

  return (
    <FormDialog open={open} onClose={onClose} title={purchase ? "Editar compra" : "Nueva compra"}>
      <form onSubmit={handleSubmit} className="grid gap-5">
        <Field label="¿Dónde compraste?" htmlFor="purchase-store">
          <input id="purchase-store" value={tienda} onChange={(e) => setTienda(e.target.value)} placeholder="Nombre de la tienda" autoComplete="off" required className={fieldClass} />
          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {suggestions.map((t) => (
                <button key={t} type="button" onClick={() => setTienda(t)} className={chipClass(false)}>{t}</button>
              ))}
            </div>
          )}
        </Field>
        <Field label="¿Cuánto gastaste? (₡)" htmlFor="purchase-amount">
          <input id="purchase-amount" inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value.replace(/[^\d.]/g, ""))} placeholder="0" required className={fieldClass} />
        </Field>
        <Field label="¿Qué día?" htmlFor="purchase-date">
          <DateField id="purchase-date" value={fecha} onChange={setFecha} maxDate={new Date()} />
        </Field>
        <button type="submit" disabled={saving || !tienda.trim() || !(Number(monto) > 0)} className={primaryButtonClass}>
          {saving ? "Guardando…" : "Guardar compra"}
        </button>
        {purchase && (
          <button type="button" onClick={() => setConfirmDelete(true)} className={dangerButtonClass}>
            <Trash2 className="size-5" />
            Borrar esta compra
          </button>
        )}
      </form>

      <ConfirmModal
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onConfirm={handleDelete}
        title="¿Borrar esta compra?"
        description={`La compra en “${purchase?.tienda ?? ""}” se borra. Esto no se puede deshacer.`}
        confirmText="Sí, borrar"
        isLoading={remove.isPending}
      />
    </FormDialog>
  )
}
