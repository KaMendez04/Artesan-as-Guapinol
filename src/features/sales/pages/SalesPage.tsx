import { useMemo, useState } from "react"
import { ChevronRight, Plus, ReceiptText } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { isSameMonth, isSameWeek, isSameYear } from "date-fns"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { cardClass, fieldClass } from "@/shared/components/ui/field"
import { FilterButton, FilterPanel } from "@/shared/components/ui/filters"
import { IconAction } from "@/shared/components/ui/icon-action"
import { SearchInput } from "@/shared/components/ui/search-input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"
import { CreateSaleDialog } from "../components/CreateSaleDialog"
import { usePlaces } from "../hooks/usePlace"
import { useAllSales } from "../hooks/useSale"
import { formatSaleDate } from "../utils/date"

const ITEMS_PER_PAGE = 10

type Period = "all" | "week" | "month" | "year"

const PERIODS: { id: Period; label: string }[] = [
  { id: "all", label: "Período" },
  { id: "year", label: "Este año" },
  { id: "month", label: "Este mes" },
  { id: "week", label: "Esta semana" },
]

function isInPeriod(date: Date, period: Period, now: Date) {
  if (period === "week") return isSameWeek(date, now, { weekStartsOn: 1 })
  if (period === "month") return isSameMonth(date, now)
  if (period === "year") return isSameYear(date, now)
  return true
}

export default function SalesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  // ?nueva=1 viene del botón "Nueva venta" de Inicio.
  const [creating, setCreating] = useState(() => searchParams.has("nueva"))
  const [createKey, setCreateKey] = useState(0)
  const [search, setSearch] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [period, setPeriod] = useState<Period>("all")
  const [placeId, setPlaceId] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const { data: sales, isLoading, error } = useAllSales()
  const { data: places = [] } = usePlaces()

  useTour("ventas", !isLoading && !creating)

  const placeNames = useMemo(() => new Map(places.map((p) => [p.idPlace, p.name])), [places])
  const usedPlaces = useMemo(() => {
    const used = new Set(sales.map((s) => s.idPlace))
    return places.filter((p) => used.has(p.idPlace))
  }, [places, sales])

  const filtered = useMemo(() => {
    const now = new Date()
    const query = search.trim().toLowerCase()
    return sales.filter((s) => {
      const date = new Date(s.dateSale)
      const text = `${placeNames.get(s.idPlace) ?? ""} ${formatSaleDate(s.dateSale)} ${date.toLocaleDateString("es-CR")}`
      return (
        (!placeId || String(s.idPlace) === placeId) &&
        isInPeriod(date, period, now) &&
        (!query || text.toLowerCase().includes(query))
      )
    })
  }, [sales, placeId, period, search, placeNames])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const page = Math.min(currentPage, totalPages)
  const visible = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)
  const hasFilters = period !== "all" || placeId !== ""

  const clearFilters = () => {
    setPeriod("all")
    setPlaceId("")
    setCurrentPage(1)
  }

  const openCreate = () => {
    setCreateKey((k) => k + 1)
    setCreating(true)
  }

  const closeCreate = () => {
    setCreating(false)
    if (searchParams.has("nueva")) setSearchParams({}, { replace: true })
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
      <PageHeader title="Ventas" tour="ventas">
        <FilterButton open={showFilters} active={hasFilters} onClick={() => setShowFilters((v) => !v)} tourId="filtros-ventas" />
      </PageHeader>

      {showFilters && (
        <FilterPanel onClear={clearFilters}>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={placeId}
              onChange={(e) => { setPlaceId(e.target.value); setCurrentPage(1) }}
              aria-label="Lugar"
              className={cn(fieldClass, "min-w-0 px-3")}
            >
              <option value="">Lugares</option>
              {usedPlaces.map((p) => (
                <option key={p.idPlace} value={p.idPlace}>{p.name}</option>
              ))}
            </select>
            <select
              value={period}
              onChange={(e) => { setPeriod(e.target.value as Period); setCurrentPage(1) }}
              aria-label="Período"
              className={cn(fieldClass, "min-w-0 px-3")}
            >
              {PERIODS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
        </FilterPanel>
      )}

      <div className="flex gap-2">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1) }} placeholder="Buscar lugar o fecha" className="min-w-0 flex-1" />
        <IconAction primary icon={Plus} label="Nueva venta" onClick={openCreate} tourId="nueva-venta" />
      </div>

      {error && (
        <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
          No hay conexión. Puede que falten las ventas más nuevas.
          <span className="block text-xs break-all opacity-70">{(error as { message?: string }).message}</span>
        </p>
      )}

      {isLoading && sales.length === 0 ? (
        <div className="grid gap-3">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={hasFilters || search ? "No hay ventas aquí" : "Todavía no hay ventas"}
          description={hasFilters || search ? "Probá con otra fecha u otro lugar." : "Tocá el botón + para anotar la primera."}
        />
      ) : (
        <ul data-tour="lista-ventas" className="grid gap-3">
          {visible.map((sale) => (
            <li key={sale.idSale}>
              <button
                type="button"
                onClick={() => navigate(`/app/ventas/${sale.idSale}`)}
                className={cn(cardClass, "flex w-full items-center gap-3 p-4 text-left transition hover:shadow-md")}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold break-words">{placeNames.get(sale.idPlace) ?? "Lugar"}</span>
                  <span className="block text-sm text-muted-foreground">{formatSaleDate(sale.dateSale)}</span>
                </span>
                <span className="text-base font-bold whitespace-nowrap text-brand tabular-nums">{formatColones(sale.subtotal)}</span>
                <ChevronRight className="size-5 shrink-0 opacity-40" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AppPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} />

      <CreateSaleDialog
        key={createKey}
        open={creating}
        onClose={closeCreate}
        onCreated={(idSale) => navigate(`/app/ventas/${idSale}`)}
      />
    </div>
  )
}
