import { useState } from "react"
import { AppPagination } from "@/shared/components/ui/AppPagination"
import type { Category } from "../types/category.types"
import type { Product } from "../types/product.types"
import { ProductActionsDialog } from "./ProductActionsDialog"
import { ProductFormDialog } from "./ProductFormDialog"
import { ProductTile } from "./ProductTile"

const ITEMS_PER_PAGE = 12

interface ProductGridProps {
    products: Product[]
    categories: Category[]
}

/** Fichas de productos; al tocar una se abre lo que se puede hacer con ella. */
export function ProductGrid({ products, categories }: ProductGridProps) {
    const [currentPage, setCurrentPage] = useState(1)
    const [openId, setOpenId] = useState<number | null>(null)
    const [editing, setEditing] = useState<Product | null>(null)

    const totalPages = Math.max(1, Math.ceil(products.length / ITEMS_PER_PAGE))
    const page = Math.min(currentPage, totalPages)
    const opened = products.find((p) => p.idProduct === openId) ?? null

    return (
        <>
            <ul data-tour="lista-productos" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {products.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE).map((p) => (
                    <li key={p.idProduct}>
                        <ProductTile product={p} onClick={() => setOpenId(p.idProduct)} />
                    </li>
                ))}
            </ul>
            <AppPagination currentPage={page} totalPages={totalPages} onPageChange={setCurrentPage} />

            {opened && (
                <ProductActionsDialog
                    product={opened}
                    categoryName={categories.find((c) => c.idCategory === opened.idCategory)?.name ?? undefined}
                    onClose={() => setOpenId(null)}
                    onEdit={(p) => {
                        setOpenId(null)
                        setEditing(p)
                    }}
                />
            )}
            {editing && <ProductFormDialog open onClose={() => setEditing(null)} categories={categories} product={editing} />}
        </>
    )
}
