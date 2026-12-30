import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useNavigate, useSearchParams } from "react-router-dom"
import { Search, ArrowLeft, ShoppingBag } from "lucide-react"
import { cn } from "@/shared/utils"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { CategoryCard } from "@/features/catalog/components/CategoryCard"
import { ProductCard } from "@/features/catalog/components/ProductCard"
import { ProductDetailDialog } from "@/features/catalog/components/ProductDetailDialog"
import { useCategories, useCatalogShareDetail } from "@/features/catalog/hooks/useCategory"
import { useProducts } from "@/features/catalog/hooks/useProduct"
import { useStoreBanner } from "@/features/settings/hooks/useStoreBanner"
import { SeasonGarland, SeasonGreeting } from "@/shared/season/SeasonDecor"
import { CATALOG_BANNER_ASPECT } from "@/shared/constants/brand"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import type { Product } from "@/features/catalog/types/product.types"
import type { Category } from "@/features/catalog/types/category.types"

const PRODUCTS_PER_PAGE = 12
const CATEGORIES_PER_PAGE = 9
const EMPTY_CATEGORIES: Category[] = []
const EMPTY_PRODUCTS: Product[] = []

export default function PublicCatalogPage() {
    const { token, id } = useParams()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const [search, setSearch] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [pressedCardId, setPressedCardId] = useState<string | null>(null)
    const pressTimeoutsRef = useRef<number[]>([])

    const { data: share, isLoading: isLoadingShare } = useCatalogShareDetail(token || "")

    const { data: bannerUrl, isLoading: isLoadingBanner } = useStoreBanner()

    const categoryId = id ? Number(id) : share?.category_id

    const { data: categories = EMPTY_CATEGORIES, isLoading: isLoadingCats } = useCategories({ state: "active" })

    const { data: products = EMPTY_PRODUCTS, isLoading: isLoadingProducts } = useProducts({
        idCategory: categoryId || undefined,
        state: "active"
    })

    const pid = searchParams.get("pid")
    const selectedProduct = useMemo(() => {
        if (!pid || products.length === 0) return null
        return products.find(p => p.idProduct === Number(pid)) || null
    }, [pid, products])

    const isLoading = isLoadingShare || isLoadingCats || (!!categoryId && isLoadingProducts)

    useEffect(() => {
        document.documentElement.classList.add("no-scrollbar")
        document.body.classList.add("no-scrollbar")

        return () => {
            document.documentElement.classList.remove("no-scrollbar")
            document.body.classList.remove("no-scrollbar")
            pressTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
        }
    }, [])

    const filteredCategories = categories.filter((c: Category) => {
        const matchesSearch = c.name?.toLowerCase().includes(search.toLowerCase())
        const matchesCategory = share?.category_id ? c.idCategory === share.category_id : true
        return matchesSearch && matchesCategory
    })

    const currentCategory = categories.find((c: Category) => c.idCategory === categoryId)

    const filteredProducts = products.filter((p: Product) =>
        p.name?.toLowerCase().includes(search.toLowerCase())
    )

    // Products Pagination
    const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * PRODUCTS_PER_PAGE
        return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE)
    }, [filteredProducts, currentPage])

    // Categories Pagination
    const totalPagesCats = Math.ceil(filteredCategories.length / CATEGORIES_PER_PAGE)
    const paginatedCategories = useMemo(() => {
        const start = (currentPage - 1) * CATEGORIES_PER_PAGE
        return filteredCategories.slice(start, start + CATEGORIES_PER_PAGE)
    }, [filteredCategories, currentPage])


    const handleSelectProduct = (product: Product | null) => {
        if (product) {
            searchParams.set("pid", product.idProduct.toString())
        } else {
            searchParams.delete("pid")
        }
        setSearchParams(searchParams, { replace: true })
    }

    const runCardPress = (cardId: string, action: () => void) => {
        setPressedCardId(cardId)
        pressTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))

        const actionTimeout = window.setTimeout(action, 110)
        const resetTimeout = window.setTimeout(() => {
            setPressedCardId((currentId) => currentId === cardId ? null : currentId)
        }, 240)

        pressTimeoutsRef.current = [actionTimeout, resetTimeout]
    }

    const showBackButton = categoryId && !share?.category_id

    return (
        <div className="light flex min-h-screen flex-col bg-[#FAFAF5] text-[#5D4037] transition-colors duration-300 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards">

            {/* ═══ HEADER — Catalog banner ═══ */}
            <header className="border-b border-[#E8E5D8] bg-white">
                {/* Misma forma con que se recorta la portada: así se ve igual que al elegirla. */}
                <div className="relative mx-auto max-w-5xl overflow-hidden" style={{ aspectRatio: CATALOG_BANNER_ASPECT }}>
                    {!isLoadingBanner && (
                        <img
                            src={bannerUrl ? thumbnailUrl(bannerUrl, 1500, 1500 / CATALOG_BANNER_ASPECT) : "/catalogo.png"}
                            alt="Artesanías Guapinol"
                            className="absolute inset-0 size-full object-cover object-center"
                        />
                    )}
                    <SeasonGarland className="absolute inset-x-0 top-0" />
                    {categoryId && (
                        <div className="absolute inset-x-0 bottom-0">
                            <div className="mx-auto max-w-5xl px-5 pb-5">
                                <h1 className="w-fit rounded-2xl bg-white px-4 py-2 text-2xl font-bold text-[#5D4037] md:text-3xl">
                                    {currentCategory?.name || "Nuestros Productos"}
                                </h1>
                            </div>
                        </div>
                    )}
                </div>
                <SeasonGreeting />
            </header>

            {/* ═══ NAV BAR — Back + Search together ═══ */}
            <div className="sticky top-0 z-10 bg-[#FAFAF5] border-b border-[#E8E5D8]">
                <div className="mx-auto max-w-5xl px-5 py-3">
                    <div className="flex items-center gap-3">
                        {/* Back button — always accessible */}
                        {showBackButton && (
                            <Button
                                variant="outline"
                                className="h-12 shrink-0 gap-1.5 rounded-full border-[#E8E5D8] text-[#5D4037] hover:bg-white hover:text-brand hover:border-brand/40"
                                onClick={() => {
                                    setSearch("")
                                    setCurrentPage(1)
                                    navigate(`/v/${token}`)
                                }}
                            >
                                <ArrowLeft className="size-4" />
                                Volver
                            </Button>
                        )}

                        {/* Search bar */}
                        <div className="relative flex-1 max-w-md mx-auto">
                            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#5D4037]" />
                            <Input
                                className="h-12 rounded-full border border-[#8d7b73] bg-white pl-10 text-sm text-[#5D4037] shadow-none placeholder:text-[#5D4037]/80 focus-visible:ring-1 focus-visible:ring-brand/50 focus-visible:border-brand/50"
                                placeholder={categoryId ? "Buscar productos..." : "Buscar categorías..."}
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value)
                                    setCurrentPage(1)
                                }}
                            />
                        </div>

                        {/* Product count on right for balance */}
                        {categoryId && !isLoading && (
                            <span className="hidden sm:block shrink-0 text-xs font-medium text-[#5D4037]">
                                {filteredProducts.length} {filteredProducts.length === 1 ? "producto" : "productos"}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* ═══ CONTENT GRID ═══ */}
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
                {isLoading ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-3 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={`skeleton-cat-${i}`} className="p-4 rounded-3xl bg-white shadow-sm ring-1 ring-[#E8E5D8]">
                                <Skeleton className="aspect-square w-full bg-[#E8E5D8]/50" />
                                <div className="space-y-2 p-4">
                                    <Skeleton className="h-4 w-3/4 bg-[#E8E5D8]/50" />
                                    <Skeleton className="h-3 w-1/2 bg-[#E8E5D8]/50" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : categoryId ? (
                    /* ── Products View ── */
                    filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-brand/10">
                                <ShoppingBag className="size-9 text-brand" />
                            </div>
                            <h3 className="text-xl font-bold text-[#5D4037]">
                                {search ? "No encontramos productos" : "Aún no hay productos"}
                            </h3>
                            <p className="mt-2 max-w-xs text-sm text-[#5D4037]">
                                {search
                                    ? `No hay resultados para "${search}". Intentá con otro término.`
                                    : "Pronto agregaremos artesanías a esta categoría. ¡Volvé pronto!"}
                            </p>
                            {search && (
                                <Button
                                    variant="outline"
                                    className="mt-5 h-12 rounded-full border-brand/30 text-brand hover:bg-brand/5"
                                    onClick={() => setSearch("")}
                            >
                                Limpiar búsqueda
                            </Button>
                        )}
                    </div>
                ) : (
                        <>
                            <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-3 lg:grid-cols-4">
                                {paginatedProducts.map((product) => (
                                    <div
                                        key={product.idProduct}
                                        className={cn(
                                            "catalog-clickable-card",
                                            pressedCardId === `product-${product.idProduct}` && "catalog-card-press"
                                        )}
                                    >
                                        <ProductCard
                                            product={product}
                                            onClick={(p) => runCardPress(`product-${p.idProduct}`, () => handleSelectProduct(p))}
                                        />
                                    </div>
                                ))}
                            </div>

                            <AppPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} className="mt-8" />
                        </>
                    )
                ) : (
                    /* ── Categories View ── */
                    <>
                        <div className="mb-5 flex items-center justify-center">
                            <h2 className="text-lg font-bold text-[#5D4037]">
                                Categorías
                            </h2>
                        </div>

                        {filteredCategories.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-brand/10">
                                    <Search className="size-9 text-brand" />
                                </div>
                                <h3 className="text-xl font-bold text-[#5D4037]">No encontramos lo que buscás</h3>
                                <p className="mt-2 max-w-xs text-sm font-medium text-[#5D4037]">
                                    Intentá con otra palabra clave
                                </p>
                                {search && (
                                    <Button
                                        variant="outline"
                                        className="mt-5 h-12 rounded-full border-brand/30 text-brand hover:bg-brand/5"
                                        onClick={() => setSearch("")}
                                    >
                                        Limpiar búsqueda
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-3 lg:grid-cols-3">
                                    {paginatedCategories.map((category: Category) => (
                                        <div
                                            key={category.idCategory}
                                            className={cn(
                                                "catalog-clickable-card",
                                                pressedCardId === `category-${category.idCategory}` && "catalog-card-press"
                                            )}
                                        >
                                            <CategoryCard
                                                category={category}
                                                onClick={(c: Category) => runCardPress(`category-${c.idCategory}`, () => {
                                                    setSearch("")
                                                    setCurrentPage(1)
                                                    navigate(`/v/${token}/${c.idCategory}`)
                                                })}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <AppPagination currentPage={currentPage} totalPages={totalPagesCats} onPageChange={setCurrentPage} className="mt-8" />
                            </>
                        )}
                    </>
                )}
            </main>

            {/* ═══ FOOTER ═══ */}
            <footer className="border-t border-[#E8E5D8] bg-white">
                <div className="mx-auto max-w-5xl px-5 py-6">
                    <div className="flex flex-col items-center gap-3">
                        <img
                            src="https://res.cloudinary.com/dkwvaxxdw/image/upload/v1771647969/WhatsApp_Image_2026-02-20_at_10.25.08_PM_tunvuh.jpg"
                            alt="Artesanías Guapinol"
                            className="h-10 w-auto object-contain"
                        />
                        <span className="text-xs font-medium text-[#5D4037]">
                            © {new Date().getFullYear()} Artesanías Guapinol · Costa Rica
                        </span>
                    </div>
                </div>
            </footer>

            <ProductDetailDialog
                key={selectedProduct?.idProduct || 'none'}
                product={selectedProduct}
                isOpen={!!selectedProduct}
                onOpenChange={() => handleSelectProduct(null)}
                catalogToken={token}
            />
        </div>
    )
}
