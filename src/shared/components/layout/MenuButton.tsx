import { Menu } from "lucide-react"
import { useSidebar } from "@/shared/components/ui/sidebar"

/** Abre el menú lateral en teléfonos (en pantallas grandes siempre está a la vista). */
export function MenuButton() {
  const { setOpenMobile } = useSidebar()
  return (
    <button
      type="button"
      onClick={() => setOpenMobile(true)}
      data-tour="menu"
      aria-label="Abrir menú"
      className="-ml-2 flex size-12 shrink-0 items-center justify-center rounded-full transition hover:bg-muted active:scale-90 md:hidden"
    >
      <Menu className="size-7" />
    </button>
  )
}
