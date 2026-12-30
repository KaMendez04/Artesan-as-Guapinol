import { useState } from "react"
import { Layers, Package, Plus, Share2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { IconAction } from "@/shared/components/ui/icon-action"
import { SearchInput } from "@/shared/components/ui/search-input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { useTour } from "@/shared/tour/useTour"
import { CategoryFormDialog } from "../components/CategoryFormDialog"
import { CategoryTile } from "../components/CategoryTile"
import { ProductGrid } from "../components/ProductGrid"
import { ShareCatalogDialog } from "../components/ShareCatalogDialog"
import { useCategories } from "../hooks/useCategory"
import { useProducts } from "../hooks/useProduct"
import { normalize } from "../utils/search"


/** Primero las categorías; al tocar una se ven sus productos. */
export default function CatalogPage() {
    const navigate = useNavigate()
    const [search, setSearch] = useState("")
    const [dialog, setDialog] = useState<"share" | "category" | null>(null)
    const close = () => setDialog(null)

    const { data: categories = [], isLoading: loadingCategories } = useCategories()
    const { data: products = [], isLoading: loadingProducts, error } = useProducts()
    const isLoading = loadingCategories || loadingProducts

    useTour("categorias", !isLoading && !dialog)

    const query = normalize(search)
    const categoryIds = new Set(categories.map((c) => c.idCategory))
    const uncategorized = products.filter((p) => !p.idCategory || !categoryIds.has(p.idCategory))
    const foundCategories = categories.filter((c) => normalize(c.name).includes(query))
    const foundProducts = query ? products.filter((p) => normalize(p.name).includes(query)) : []
    const showUncategorized = !query && uncategorized.length > 0

    return (
        <div className="grid gap-4 animate-in fade-in duration-300">
            <PageHeader title="Catálogo" tour="categorias">
                <IconAction icon={Share2} label="Compartir con clientes" onClick={() => setDialog("share")} tourId="compartir-catalogo" />
            </PageHeader>

            <div className="flex gap-2">
                <SearchInput value={search} onChange={setSearch} placeholder="Buscar en el catálogo" className="min-w-0 flex-1" />
                <IconAction primary icon={Plus} label="Nueva categoría" onClick={() => setDialog("category")} tourId="nueva-categoria" />
            </div>

            {error && (
                <p className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">
                    No se pudo actualizar el catálogo. Revisá el internet.
                </p>
            )}

            {isLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
                </div>
            ) : (
                <>
                    {(foundCategories.length > 0 || showUncategorized) && (
                        <section className="grid gap-3">
                            <h2 className="text-base font-semibold">Categorías</h2>
                            <ul data-tour="lista-categorias" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                {foundCategories.map((c) => {
                                    const own = products.filter((p) => p.idCategory === c.idCategory)
                                    return (
                                        <li key={c.idCategory}>
                                            <CategoryTile
                                                name={c.name ?? "Sin nombre"}
                                                image={c.image_url}
                                                count={own.length}
                                                hidden={c.state === "inactive"}
                                                onClick={() => navigate(`/app/catalogo/${c.idCategory}`)}
                                            />
                                        </li>
                                    )
                                })}
                                {showUncategorized && (
                                    <li>
                                        <CategoryTile name="Sin categoría" count={uncategorized.length} onClick={() => navigate("/app/catalogo/otros")} />
                                    </li>
                                )}
                            </ul>
                        </section>
                    )}

                    {foundProducts.length > 0 && (
                        <section className="grid gap-3">
                            <h2 className="text-base font-semibold">Productos</h2>
                            <ProductGrid key={query} products={foundProducts} categories={categories} />
                        </section>
                    )}

                    {foundCategories.length === 0 && foundProducts.length === 0 && !showUncategorized && (
                        <EmptyState
                            icon={query ? Package : Layers}
                            title={query ? "No encontramos nada con ese nombre" : "Todavía no hay categorías"}
                            description={query ? "Probá con otra palabra." : "Tocá el botón + para crear la primera, por ejemplo “Pulseras”."}
                        />
                    )}
                </>
            )}

            {dialog === "share" && <ShareCatalogDialog open onClose={close} />}
            {dialog === "category" && <CategoryFormDialog open category={null} onClose={close} />}
        </div>
    )
}
