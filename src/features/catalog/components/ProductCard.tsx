import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { formatColones } from "@/shared/utils/money"
import { BrandPlaceholder } from "./BrandPlaceholder"
import type { Product } from "../types/product.types"

interface ProductCardProps {
    product: Product
    onClick: (product: Product) => void
}

/** Producto como lo ve el cliente en el catálogo público. */
export function ProductCard({ product, onClick }: ProductCardProps) {
    const images = product.images ?? []

    return (
        <button
            type="button"
            onClick={() => onClick(product)}
            className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white text-center shadow-sm ring-1 ring-[#E8E5D8] transition hover:shadow-lg hover:ring-brand"
        >
            <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[#F5F3EB]">
                {images[0] ? (
                    <img src={thumbnailUrl(images[0], 600, 600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : (
                    <BrandPlaceholder />
                )}
                {images.length > 1 && (
                    <span className="absolute top-2 right-2 rounded-full bg-[#5D4037] px-2 py-0.5 text-xs font-semibold text-white">
                        {images.length} fotos
                    </span>
                )}
            </span>
            <span className="grid w-full flex-1 content-between gap-1 p-3">
                <span className="line-clamp-2 text-sm font-bold break-words text-[#5D4037]">{product.name}</span>
                <span className="text-base font-extrabold text-brand">{formatColones(product.price)}</span>
            </span>
        </button>
    )
}
