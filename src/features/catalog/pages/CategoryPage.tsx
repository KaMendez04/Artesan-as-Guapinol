import { useState } from "react"
import { Package, Pencil, Plus, Share2 } from "lucide-react"
import { Navigate, useParams } from "react-router-dom"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { IconAction } from "@/shared/components/ui/icon-action"
import { SearchInput } from "@/shared/components/ui/search-input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { CategoryFormDialog } from "../components/CategoryFormDialog"
import { ProductFormDialog } from "../components/ProductFormDialog"
import { ProductGrid } from "../components/ProductGrid"
import { ShareCatalogDialog } from "../components/ShareCatalogDialog"
import { useCategories } from "../hooks/useCategory"
import { useProducts } from "../hooks/useProduct"
import { normalize } from "../utils/search"

/** Los productos de una categoría. /app/catalogo/otros muestra los que no tienen ninguna. */
export default function CategoryPage() {
    const { id } = useParams()
    const [search, setSearch] = useState("")
    const [dialog, setDialog] = useState<"share" | "edit" | "product" | null>(null)
    const close = () => setDialog(null)

    const { data: categories = [], isLoading: loadingCategories, isSuccess } = useCategories()
    const { data: products = [], isLoading: loadingProducts, error } = useProducts()
    const isLoading = loadingCategories || loadingProducts

    useTour("categoria", !isLoading && !dialog)

    const uncategorized = id === "otros"
    const category = categories.find((c) => String(c.idCategory) === id)
    if (isSuccess && !category && !uncategorized) return <Navigate to="/app/catalogo" replace />

    const own = products.filter((p) =>
        uncategorized ? !categories.some((c) => c.idCategory === p.idCategory) : p.idCategory === category?.idCategory
    )
    const query = normalize(search)
    const visible = own.filter((p) => normalize(p.name).includes(query))

    return (
        <div className="grid gap-4 animate-in fade-in duration-300">
            <PageHeader title={uncategorized ? "Sin categoría" : category?.name ?? "Categoría"} tour="categoria">
                {category && <IconAction icon={Share2} label="Compartir esta categoría" onClick={() => setDialog("share")} tourId="compartir-categoria" />}
            </PageHeader>

            <div className="flex gap-2">
                <SearchInput value={search} onChange={setSearch} placeholder="Buscar producto" className="min-w-0 flex-1" />
                <IconAction primary icon={Plus} label="Agregar producto" onClick={() => setDialog("product")} tourId="nuevo-producto" />
            </div>

            {error && (
                <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
                    No se pudo actualizar el catálogo. Revisá el internet.
                </p>
            )}

            {isLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
                </div>
            ) : (
                <>
                    <div className="flex min-h-11 items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            {visible.length} {visible.length === 1 ? "producto" : "productos"}
                        </p>
                        {category && (
                            <button type="button" onClick={() => setDialog("edit")} data-tour="editar-categoria" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-brand">
                                <Pencil className="size-4" />
                                Editar categoría
                            </button>
                        )}
                    </div>
                    {visible.length > 0 ? (
                        <ProductGrid key={query} products={visible} categories={categories} />
                    ) : (
                        <EmptyState
                            icon={Package}
                            title={query ? "No encontramos ese producto" : "Todavía no hay productos aquí"}
                            description={query ? "Probá con otra palabra." : "Tocá el botón + para poner el primero."}
                        />
                    )}
                </>
            )}

            {dialog === "share" && <ShareCatalogDialog open onClose={close} category={category} />}
            {dialog === "edit" && category && <CategoryFormDialog open category={category} onClose={close} />}
            {dialog === "product" && <ProductFormDialog open onClose={close} categories={categories} product={null} defaultCategoryId={category?.idCategory} />}
        </div>
    )
}
