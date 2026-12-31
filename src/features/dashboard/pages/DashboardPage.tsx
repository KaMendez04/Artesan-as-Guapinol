import { Suspense, lazy } from "react"
import { CalendarDays, ChevronRight, Layers, ReceiptText } from "lucide-react"
import { Link } from "react-router-dom"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { cardClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { useSeason } from "@/shared/season/useSeason"
import { cn } from "@/shared/utils"
import { usePedidos } from "@/features/pedidos/hooks/usePedido"
import { compareEntrega, entregaLabel, getUrgencia, isPendiente } from "@/features/pedidos/utils/entrega"
import { useDashboardStats } from "../hooks/useDashboardStats"

const DashboardSalesChart = lazy(() => import("../components/DashboardSalesChart").then(m => ({ default: m.DashboardSalesChart })))
const DashboardTopProductsChart = lazy(() => import("../components/DashboardTopProductsChart").then(m => ({ default: m.DashboardTopProductsChart })))

const MAX_PEDIDOS = 3

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "¡Buenos días!"
  return hour < 18 ? "¡Buenas tardes!" : "¡Buenas noches!"
}

const actionClass =
  `${cardClass} flex min-h-32 flex-col items-center justify-center gap-2 p-4 text-center text-base font-semibold transition hover:shadow-md active:scale-[0.98]`

export default function DashboardPage() {
  const { data, isLoading, isError, isPaused, refetch } = useDashboardStats()
  const statsUnavailable = !data && (isError || isPaused)
  const { data: pedidos = [], isLoading: loadingPedidos } = usePedidos()

  const season = useSeason()

  useTour("inicio", !isLoading && !loadingPedidos)

  const soon = pedidos
    .filter((p) => isPendiente(p) && ["atrasado", "hoy", "semana"].includes(getUrgencia(p.fecha_entrega)))
    .sort(compareEntrega)

  return (
    <div className="grid gap-5 animate-in fade-in duration-300">
      <PageHeader title={greeting()} subtitle={season?.greeting ?? "¿Qué vamos a hacer?"} tour="inicio" />

      <div data-tour="acciones" className="grid grid-cols-2 gap-3">
        <Link to="/app/ventas?nueva=1" className={actionClass}>
          <ReceiptText className="size-9 text-brand" />
          Nueva venta
        </Link>
        <Link to="/app/catalogo" className={actionClass}>
          <Layers className="size-9 text-brand" />
          Catálogo
        </Link>
      </div>

      <section data-tour="pendientes" className={cn(cardClass, "overflow-hidden")}>
        <Link to="/app/pedidos" className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
          <h2 className="text-base font-semibold">Entregas cercanas</h2>
          <span className="flex items-center gap-1 text-sm font-semibold text-brand">
            Ver todo <ChevronRight className="size-5" />
          </span>
        </Link>
        {soon.length === 0 ? (
          <p className="border-t border-border px-4 py-4 text-sm text-muted-foreground">
            {loadingPedidos ? "Cargando…" : "Nada para los próximos 7 días. ¡Todo al día!"}
          </p>
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {soon.slice(0, MAX_PEDIDOS).map((p) => {
              const late = getUrgencia(p.fecha_entrega) === "atrasado"
              return (
                <li key={p.id_pedido}>
                  <Link to={`/app/pedidos?open=${p.id_pedido}`} className="flex min-h-16 items-center gap-3 px-4 py-3">
                    <CalendarDays className={cn("size-6 shrink-0", late ? "text-red-700 dark:text-red-300" : "text-brand")} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{p.nombre_cliente || p.descripcion}</span>
                      <span className={cn("block text-sm first-letter:uppercase", late ? "font-semibold text-red-700 dark:text-red-300" : "text-muted-foreground")}>
                        {p.fecha_entrega && entregaLabel(p.fecha_entrega)}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 opacity-40" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {statsUnavailable ? (
        <section className={cn(cardClass, "grid justify-items-center gap-3 p-5 text-center")}>
          <p className="text-sm">No se pudieron cargar los gráficos. Revisá el internet.</p>
          <button type="button" onClick={() => refetch()} className={secondaryButtonClass}>Intentar otra vez</button>
        </section>
      ) : (
      <div className="grid gap-5 lg:grid-cols-7">
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl lg:col-span-4" />}>
          <DashboardSalesChart year={data?.year ?? new Date().getFullYear()} data={data?.monthlySales ?? []} isLoading={!data} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl lg:col-span-3" />}>
          <DashboardTopProductsChart year={data?.year ?? new Date().getFullYear()} data={data?.topProducts ?? []} isLoading={!data} />
        </Suspense>
      </div>
      )}
    </div>
  )
}
