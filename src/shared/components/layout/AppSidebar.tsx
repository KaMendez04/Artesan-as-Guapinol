import { DoorOpen, Settings, X } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/shared/components/ui/sidebar"
import { cn } from "@/shared/utils"
import { isActiveRoute, NAV_ITEMS } from "./navItems"

interface AppSidebarProps {
  onLogout: () => void
}

const rowClass =
  "flex min-h-12 w-full items-center gap-3 rounded-full px-4 text-sm font-medium text-foreground transition hover:bg-muted"

const activeClass = "bg-brand/12 font-semibold text-brand"

export function AppSidebar({ onLogout }: AppSidebarProps) {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const inSettings = isActiveRoute(pathname, "/app/ajustes")

  return (
    <Sidebar>
      <SidebarHeader className="flex min-h-[calc(4rem+var(--safe-area-inset-top))] flex-row items-center justify-between border-b px-4 pt-(--safe-area-inset-top)">
        <span className="text-lg font-bold">Artesanías Guapinol</span>
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-xl md:hidden"
          onClick={() => setOpenMobile(false)}
          aria-label="Cerrar menú"
        >
          <X className="size-6" />
        </button>
      </SidebarHeader>

      <SidebarContent className="gap-1 p-2">
        {NAV_ITEMS.map(({ title, url, icon: Icon }) => {
          const active = isActiveRoute(pathname, url)
          return (
            <Link
              key={url}
              to={url}
              onClick={() => setOpenMobile(false)}
              aria-current={active ? "page" : undefined}
              className={cn(rowClass, active && activeClass)}
            >
              <Icon className="size-6" />
              {title}
            </Link>
          )
        })}
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t p-2 pb-[calc(0.5rem+var(--safe-area-inset-bottom))]">
        <Link
          to="/app/ajustes"
          onClick={() => setOpenMobile(false)}
          aria-current={inSettings ? "page" : undefined}
          className={cn(rowClass, inSettings && activeClass)}
        >
          <Settings className="size-6" />
          Ajustes
        </Link>
        <button type="button" className={cn(rowClass, "text-red-700 dark:text-red-300")} onClick={onLogout}>
          <DoorOpen className="size-6" />
          Cerrar sesión
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}
