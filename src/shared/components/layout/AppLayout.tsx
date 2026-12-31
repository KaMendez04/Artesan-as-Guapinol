import { useState } from "react"
import { Link, Outlet, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { Preferences } from "@capacitor/preferences"
import { Capacitor } from "@capacitor/core"
import { sileo } from "sileo"
import { supabase } from "@/lib/supabase"
import { SidebarProvider } from "@/shared/components/ui/sidebar"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { OfflineSyncManager } from "@/shared/components/OfflineSyncManager"
import { useOfflineCatalog } from "@/shared/hooks/useOfflineCatalog"
import { DEFAULT_AVATAR_URL } from "@/shared/constants/brand"
import { useProfileStore } from "@/shared/store/useProfileStore"
import { SeasonHat } from "@/shared/season/SeasonDecor"
import { AppSidebar } from "./AppSidebar"
import { MenuButton } from "./MenuButton"
import { NotificationBell } from "./NotificationBell"

export interface AppOutletContext {
  requestLogout: () => void
}

export default function AppLayout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const avatarUrl = useProfileStore((state) => state.avatarUrl)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useOfflineCatalog()

  const requestLogout = () => setConfirmLogout(true)

  const handleLogout = async () => {
    setLoggingOut(true)
    navigate("/hasta-pronto", { replace: true })

    const { error } = await supabase.auth.signOut()
    if (error) {
      sileo.error({ title: "No se pudo cerrar la sesión", description: "Revisá el internet e intentá otra vez." })
      navigate("/app", { replace: true })
      return
    }

    if (Capacitor.isNativePlatform()) {
      await Preferences.remove({ key: "rememberMe" })
      await Preferences.remove({ key: "savedEmail" })
    } else {
      localStorage.removeItem("rememberMe")
      localStorage.removeItem("savedEmail")
    }
    // Que la próxima persona que use el teléfono no vea datos guardados.
    queryClient.clear()
  }

  return (
    <SidebarProvider>
      <OfflineSyncManager />
      <AppSidebar onLogout={requestLogout} />

      <main className="w-full min-w-0">
        <header className="sticky top-0 z-30 flex h-[calc(4rem+var(--safe-area-inset-top))] items-center justify-between gap-2 bg-background/90 px-4 pt-(--safe-area-inset-top) backdrop-blur-md md:px-6">
          <MenuButton />
          <Link to="/app" aria-label="Ir al inicio" className="relative ml-auto flex size-12 shrink-0 items-center justify-center">
            <span className="size-11 overflow-hidden rounded-full border border-border bg-white">
              <img
                src={avatarUrl ?? DEFAULT_AVATAR_URL}
                alt=""
                className={avatarUrl ? "size-full object-cover" : "size-full object-contain p-1"}
              />
            </span>
            <SeasonHat />
          </Link>
          <NotificationBell />
        </header>

        <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-[calc(2.5rem+var(--safe-area-inset-bottom))] md:p-8">
          <Outlet context={{ requestLogout } satisfies AppOutletContext} />
        </div>
      </main>

      <ConfirmModal
        open={confirmLogout}
        onOpenChange={setConfirmLogout}
        onConfirm={handleLogout}
        title="¿Cerrar sesión?"
        description="Para volver a entrar vas a necesitar tu correo y contraseña."
        confirmText="Cerrar sesión"
        isLoading={loggingOut}
      />
    </SidebarProvider>
  )
}
