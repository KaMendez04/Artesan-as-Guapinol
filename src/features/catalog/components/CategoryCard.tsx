import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { BrandPlaceholder } from "./BrandPlaceholder"
import type { Category } from "../types/category.types"

interface CategoryCardProps {
    category: Category
    onClick: (category: Category) => void
}

/** Categoría como la ve el cliente en el catálogo público. */
export function CategoryCard({ category, onClick }: CategoryCardProps) {
    return (
        <button
            type="button"
            onClick={() => onClick(category)}
            className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#E8E5D8] transition hover:shadow-lg hover:ring-brand"
        >
            <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[#F5F3EB]">
                {category.image_url ? (
                    <img src={thumbnailUrl(category.image_url, 600, 600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : (
                    <BrandPlaceholder />
                )}
            </span>
            <span className="flex flex-1 items-center justify-center p-3 text-center text-sm font-bold break-words text-[#5D4037]">
                {category.name ?? "Sin nombre"}
            </span>
        </button>
    )
}
