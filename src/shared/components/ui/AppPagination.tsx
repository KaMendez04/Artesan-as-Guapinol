import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/shared/utils"

interface AppPaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

const arrowClass =
  "flex size-12 items-center justify-center rounded-full border border-input bg-card text-brand transition hover:bg-brand/10 active:scale-95 disabled:opacity-30"

export function AppPagination({ currentPage, totalPages, onPageChange, className }: AppPaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Páginas" className={cn("flex items-center justify-center gap-4", className)}>
      <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} aria-label="Página anterior" className={arrowClass}>
        <ChevronLeft className="size-6" />
      </button>
      <span aria-live="polite" className="text-sm font-semibold">Página {currentPage} de {totalPages}</span>
      <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} aria-label="Página siguiente" className={arrowClass}>
        <ChevronRight className="size-6" />
      </button>
    </nav>
  )
}
