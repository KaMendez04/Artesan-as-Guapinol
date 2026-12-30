import { useMemo, useState } from "react"
import { ChevronRight, Plus, ShoppingCart } from "lucide-react"
import { usePurchases } from "../hooks/usePurchase"
import { PurchaseFormDialog } from "../components/PurchaseFormDialog"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { cardClass } from "@/shared/components/ui/field"
import { IconAction } from "@/shared/components/ui/icon-action"
import { SearchInput } from "@/shared/components/ui/search-input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import type { Purchase } from "../types/purchase.types"

const ITEMS_PER_PAGE = 8

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export default function PurchasesPage() {
  useTour("compras")
  const { data: purchases = [], isLoading, error } = usePurchases()

  const [dialog, setDialog] = useState<{ open: boolean; purchase: Purchase | null; key: number }>({
    open: false,
    purchase: null,
    key: 0,
  })
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return purchases
    return purchases.filter(
      (p) =>
        p.tienda.toLowerCase().includes(q) ||
        formatDate(p.fecha).includes(q) ||
        String(p.monto).includes(q),
    )
  }, [purchases, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginated = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filtered.slice(start, start + ITEMS_PER_PAGE)
  }, [filtered, safePage])

  const openDialog = (purchase: Purchase | null) =>
    setDialog((d) => ({ open: true, purchase, key: d.key + 1 }))

  return (
    <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
      <PageHeader title="Compras" subtitle="Lo que gastás en materiales" tour="compras" />

      <div className="flex gap-2">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1) }} placeholder="Buscar tienda o monto" className="min-w-0 flex-1" />
        <IconAction primary icon={Plus} label="Nueva compra" onClick={() => openDialog(null)} tourId="nueva-compra" />
      </div>

      {error && (
        <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
          No se pudieron actualizar las compras. Revisá el internet.
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title={search ? "No encontramos esa compra" : "Todavía no hay compras"}
          description={search ? "Probá con otra palabra." : "Tocá el botón + y anotá lo que gastás, para saber cuánto ganás de verdad."}
        />
      ) : (
        <ul data-tour="lista-compras" className={cn(cardClass, "divide-y divide-border overflow-hidden")}>
          {paginated.map((purchase) => (
            <li key={purchase.id}>
              <button
                type="button"
                onClick={() => openDialog(purchase)}
                className="flex min-h-18 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold break-words">{purchase.tienda}</span>
                  <span className="block text-xs text-muted-foreground">{formatDate(purchase.fecha)}</span>
                </span>
                <span className="text-base font-bold whitespace-nowrap tabular-nums">{formatColones(purchase.monto)}</span>
                <ChevronRight className="size-5 shrink-0 opacity-40" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AppPagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <PurchaseFormDialog
        key={dialog.key}
        open={dialog.open}
        onClose={() => setDialog((d) => ({ ...d, open: false }))}
        purchase={dialog.purchase}
      />
    </div>
  )
}
