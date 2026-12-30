import { useEffect } from "react"
import { hasSeenTour, startTour } from "./tour"
import type { TourName } from "./tours"

/** Muestra la guía de la pantalla la primera vez, cuando ya cargó (`ready`). */
export function useTour(name: TourName, ready = true) {
  useEffect(() => {
    if (!ready || hasSeenTour(name)) return
    const timer = setTimeout(() => {
      // Si la persona ya abrió una ventana, no la interrumpimos.
      if (!document.querySelector('[role="dialog"][data-state="open"]')) startTour(name)
    }, 700)
    return () => clearTimeout(timer)
  }, [name, ready])
}
