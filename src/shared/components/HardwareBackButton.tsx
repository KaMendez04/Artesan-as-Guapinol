import { useEffect, useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { App as CapacitorApp } from "@capacitor/app"
import { Capacitor } from "@capacitor/core"
import { ConfirmModal } from "@/shared/components/ui/confirm-modal"
import { getParentRoute } from "@/shared/navigation/parentRoute"
import { closeActiveTour } from "@/shared/tour/tour"

const OPEN_OVERLAY =
  '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"], [role="listbox"][data-state="open"]'

/** Cierra la guía o la ventana que esté encima. Devuelve true si cerró algo. */
function closeTopOverlay() {
  if (closeActiveTour()) return true
  if (!document.querySelector(OPEN_OVERLAY)) return false
  // Las ventanas de Radix se cierran con Escape, empezando por la de más arriba.
  document.body.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
  )
  return true
}

export function HardwareBackButton() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [showExitConfirm, setShowExitConfirm] = useState(false)

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const listener = CapacitorApp.addListener("backButton", () => {
      if (closeTopOverlay()) return

      const parent = getParentRoute(pathname)
      if (parent) navigate(parent, { replace: true })
      else setShowExitConfirm(true)
    })

    return () => {
      listener.then((l) => l.remove())
    }
  }, [navigate, pathname])

  return (
    <ConfirmModal
      open={showExitConfirm}
      onOpenChange={setShowExitConfirm}
      onConfirm={() => CapacitorApp.exitApp()}
      title="¿Cerrar la aplicación?"
      description="Podés volver a abrirla cuando querás."
      confirmText="Cerrar"
      cancelText="Quedarme"
      variant="default"
    />
  )
}
