import { EyeOff } from "lucide-react"
import { cardClass } from "@/shared/components/ui/field"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { cn } from "@/shared/utils"
import { formatColones } from "@/shared/utils/money"
import { BrandPlaceholder } from "./BrandPlaceholder"
import type { Product } from "../types/product.types"

interface ProductTileProps {
    product: Product
    onClick: (product: Product) => void
}

export function ProductTile({ product, onClick }: ProductTileProps) {
    const image = product.images?.[0]
    const hidden = product.state === "inactive"

    return (
        <button type="button" onClick={() => onClick(product)} className={cn(cardClass, "flex h-full w-full flex-col overflow-hidden text-left transition hover:shadow-md", hidden && "border-dashed border-input bg-muted text-muted-foreground grayscale")}>
            <span className="relative flex aspect-square w-full items-center justify-center bg-muted">
                {image ? (
                    <img src={thumbnailUrl(image, 600, 600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : (
                    <BrandPlaceholder />
                )}
                {hidden && <span className="absolute inset-0 bg-gray-400/60" />}
                {hidden && (
                    <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-gray-900 px-2 py-1 text-xs font-semibold text-white">
                        <EyeOff className="size-4" />
                        Oculto
                    </span>
                )}
            </span>
            <span className="grid flex-1 content-between gap-1 p-3">
                <span className="line-clamp-2 min-h-[2lh] text-sm font-semibold break-words">{product.name}</span>
                <span className={cn("text-base font-bold", !hidden && "text-brand")}>{formatColones(product.price)}</span>
            </span>
        </button>
    )
}
