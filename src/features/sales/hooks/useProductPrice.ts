import { useMemo } from "react"
import { useProducts } from "@/features/catalog/hooks/useProduct"

/** Precios distintos de una categoría. Salen del catálogo guardado en el teléfono: sirven sin señal. */
export function useProductPrices(idCategory: number | "") {
  const { data: products, isLoading } = useProducts()

  const data = useMemo(() => {
    const prices = (products ?? [])
      .filter((p) => p.idCategory === idCategory && p.state === "active")
      .map((p) => Number(p.price ?? 0))
      .filter((price) => price > 0)
    return [...new Set(prices)].sort((a, b) => a - b)
  }, [products, idCategory])

  return { data, isLoading }
}
