import { EyeOff } from "lucide-react"
import { cardClass } from "@/shared/components/ui/field"
import { thumbnailUrl } from "@/shared/lib/cloudinary"
import { cn } from "@/shared/utils"
import { BrandPlaceholder } from "./BrandPlaceholder"

interface CategoryTileProps {
    name: string
    image?: string | null
    count: number
    hidden?: boolean
    onClick: () => void
}

/** Una categoría en el catálogo privado: foto, nombre y cuántos productos tiene. */
export function CategoryTile({ name, image, count, hidden, onClick }: CategoryTileProps) {
    return (
        <button type="button" onClick={onClick} className={cn(cardClass, "flex h-full w-full flex-col overflow-hidden text-left transition hover:shadow-md active:scale-[0.98]", hidden && "border-dashed border-input bg-muted text-muted-foreground grayscale")}>
            <span className="relative flex aspect-square w-full items-center justify-center bg-brand/10">
                {image ? (
                    <img src={thumbnailUrl(image, 600, 600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : (
                    <BrandPlaceholder />
                )}
                {hidden && <span className="absolute inset-0 bg-gray-400/60" />}
                {hidden && (
                    <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-gray-900 px-2 py-1 text-xs font-semibold text-white">
                        <EyeOff className="size-4" />
                        Oculta
                    </span>
                )}
            </span>
            <span className="grid flex-1 content-between gap-0.5 p-3">
                <span className="line-clamp-2 min-h-[2lh] text-sm font-semibold break-words">{name}</span>
                <span className="text-xs text-muted-foreground">{count} {count === 1 ? "producto" : "productos"}</span>
            </span>
        </button>
    )
}
