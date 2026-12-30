import { useEffect, useMemo, useState } from "react"
import { ClipboardList, Plus } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { chipClass } from "@/shared/components/ui/field"
import { FilterButton, FilterPanel } from "@/shared/components/ui/filters"
import { IconAction } from "@/shared/components/ui/icon-action"
import { SearchInput } from "@/shared/components/ui/search-input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { cn } from "@/shared/utils"
import { PedidoCard } from "../components/PedidoCard"
import { PedidoDetailDialog } from "../components/PedidoDetailDialog"
import { PedidoFormDialog } from "../components/PedidoFormDialog"
import { SemanaPedidos } from "../components/SemanaPedidos"
import { ESTADOS } from "../constants/estados"
import { usePedidos } from "../hooks/usePedido"
import {
    requestNotificationPermission,
    rescheduleAllNotifications,
    setupNotificationChannel,
} from "../services/pedido-notifications"
import type { Pedido, PedidoEstado } from "../types/pedido.types"
import { compareEntrega, getUrgencia, isPendiente, URGENCIAS } from "../utils/entrega"

const EMPTY: Pedido[] = []
const ITEMS_PER_PAGE = 10

/** "pendientes" es lo normal: lo que falta, por urgencia. El resto sale del panel de filtros. */
type Vista = "pendientes" | "todos" | PedidoEstado

const VISTAS: { id: Vista; label: string }[] = [
    { id: "pendientes", label: "Pendientes" },
    ...(Object.keys(ESTADOS) as PedidoEstado[]).map((id) => ({ id, label: ESTADOS[id].label })),
    { id: "todos", label: "Todos" },
]

const inVista = (pedido: Pedido, vista: Vista) =>
    vista === "todos" || (vista === "pendientes" ? isPendiente(pedido) : pedido.estado === vista)

function matches(pedido: Pedido, query: string) {
    return [pedido.descripcion, pedido.nombre_cliente, pedido.telefono_cliente]
        .some((text) => text?.toLowerCase().includes(query))
}

export default function PedidosPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    // ?open=<id> viene de los avisos; ?nuevo=1 del botón de Inicio.
    const viewingId = searchParams.get("open")

    const [vista, setVista] = useState<Vista>("pendientes")
    const [dia, setDia] = useState<string | null>(null)
    const [showFilters, setShowFilters] = useState(false)
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [form, setForm] = useState<{ open: boolean; pedido: Pedido | null; key: number }>(() => ({
        open: searchParams.has("nuevo"),
        pedido: null,
        key: 0,
    }))

    const { data, isLoading, error } = usePedidos()
    const pedidos = data ?? EMPTY
    const viewing = pedidos.find((p) => p.id_pedido === viewingId) ?? null

    useTour("pedidos", !isLoading && !form.open && !viewingId)

    useEffect(() => {
        setupNotificationChannel()
            .then(requestNotificationPermission)
            .catch(() => {})
    }, [])

    useEffect(() => {
        // Solo con datos de verdad: si falló la carga, no hay que borrar los avisos.
        if (data) rescheduleAllNotifications(data).catch(() => {})
    }, [data])

    const query = search.trim().toLowerCase()
    // Al buscar se mira en todos, sin importar el filtro.
    const visible = useMemo(
        () => pedidos.filter((p) => (query ? matches(p, query) : inVista(p, vista) && (!dia || p.fecha_entrega === dia))),
        [pedidos, query, vista, dia]
    )

    const grouped = !query && vista === "pendientes"
    const groups = useMemo(() => {
        const sorted = [...visible].sort(compareEntrega)
        return URGENCIAS
            .map((u) => ({ ...u, items: sorted.filter((p) => getUrgencia(p.fecha_entrega) === u.id) }))
            .filter((g) => g.items.length > 0)
    }, [visible])

    const totalPages = Math.max(1, Math.ceil(visible.length / ITEMS_PER_PAGE))
    const page = Math.min(currentPage, totalPages)

    const changeVista = (next: Vista) => {
        setVista(next)
        setDia(null)
        setSearch("")
        setCurrentPage(1)
    }

    const openForm = (pedido: Pedido | null) => setForm((f) => ({ open: true, pedido, key: f.key + 1 }))
    const closeForm = () => {
        setForm((f) => ({ ...f, open: false }))
        if (searchParams.has("nuevo")) setSearchParams({}, { replace: true })
    }
    const view = (pedido: Pedido | null) =>
        setSearchParams(pedido ? { open: pedido.id_pedido } : {}, { replace: true })

    return (
        <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
            <PageHeader title="Pedidos" tour="pedidos">
                <FilterButton open={showFilters} active={vista !== "pendientes"} onClick={() => setShowFilters((v) => !v)} tourId="estados-pedido" />
            </PageHeader>

            {showFilters && (
                <FilterPanel onClear={() => changeVista("pendientes")}>
                    <div className="flex flex-wrap gap-2">
                        {VISTAS.map(({ id, label }) => (
                            <button key={id} type="button" aria-pressed={vista === id} onClick={() => changeVista(id)} className={chipClass(vista === id)}>
                                {label}
                                <span className="opacity-80">{pedidos.filter((p) => inVista(p, id)).length}</span>
                            </button>
                        ))}
                    </div>
                </FilterPanel>
            )}

            <div className="flex gap-2">
                <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1) }} placeholder="Buscar pedido o cliente" className="min-w-0 flex-1" />
                <IconAction primary icon={Plus} label="Nuevo pedido" onClick={() => openForm(null)} tourId="nuevo-pedido" />
            </div>

            {error && (
                <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
                    No se pudieron actualizar los pedidos. Revisá el internet.
                </p>
            )}

            {grouped && !isLoading && (
                <SemanaPedidos pendientes={pedidos.filter(isPendiente)} dia={dia} onDia={setDia} />
            )}

            <div data-tour="lista-pedidos" className="grid gap-5">
                {isLoading ? (
                    [0, 1, 2].map((i) => <Skeleton key={i} className="h-40 rounded-2xl" />)
                ) : visible.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title={query ? "No encontramos ese pedido" : vista === "pendientes" ? "No hay pedidos pendientes" : "Nada por aquí todavía"}
                        description={query ? "Probá con otra palabra." : vista === "pendientes" ? "Cuando te encarguen algo, tocá el botón + y anotalo." : undefined}
                    />
                ) : grouped ? (
                    groups.map((group) => (
                        <section key={group.id} className="grid gap-3">
                            <h2 className={cn("text-base font-semibold", group.id === "atrasado" && "text-red-700 dark:text-red-300")}>
                                {group.label} ({group.items.length})
                            </h2>
                            <ul className="grid gap-3">
                                {group.items.map((p) => <PedidoCard key={p.id_pedido} pedido={p} onView={view} />)}
                            </ul>
                        </section>
                    ))
                ) : (
                    <>
                        <ul className="grid gap-3">
                            {visible.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE).map((p) => (
                                <PedidoCard key={p.id_pedido} pedido={p} onView={view} />
                            ))}
                        </ul>
                        <AppPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} />
                    </>
                )}
            </div>

            <PedidoDetailDialog
                pedido={viewing}
                onClose={() => view(null)}
                onEdit={(p) => {
                    view(null)
                    openForm(p)
                }}
            />

            <PedidoFormDialog key={form.key} open={form.open} onClose={closeForm} pedido={form.pedido} />
        </div>
    )
}
