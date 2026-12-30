import { APP_CONFIG } from "@/shared/constants/config"
import { formatColones } from "@/shared/utils/money"
import { getOrCreateCatalogShare } from "../services/category.service"
import type { Category } from "../types/category.types"
import type { Product } from "../types/product.types"

export async function getCatalogUrl(category?: Category) {
    const share = await getOrCreateCatalogShare(category)
    return `${APP_CONFIG.PROD_URL}/v/${share.id}`
}

export function catalogMessage(url: string, category?: Category) {
    return category
        ? `¡Hola! Mirá nuestros productos de ${category.name}: ${url}`
        : `¡Hola! Mirá el catálogo de Artesanías Guapinol: ${url}`
}

export function productMessage(product: Product, catalogUrl: string) {
    return `${product.name} — ${formatColones(product.price)}\n${catalogUrl}?pid=${product.idProduct}`
}
