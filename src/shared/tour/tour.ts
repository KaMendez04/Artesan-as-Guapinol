import { driver, type Driver } from "driver.js"
import "driver.js/dist/driver.css"
import { TOURS, type TourName } from "./tours"

// Al cambiar mucho una pantalla se sube el número: la guía sale otra vez para todos.
const SEEN_KEY = "guapinol-guias-vistas-2"

let active: Driver | null = null

function readSeen(): TourName[] {
  try {
    const value = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]")
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function hasSeenTour(name: TourName) {
  return readSeen().includes(name)
}

function markSeen(name: TourName) {
  localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...readSeen(), name])]))
}

/** Las guías vuelven a salir solas, como la primera vez. */
export function resetTours() {
  localStorage.removeItem(SEEN_KEY)
}

export function closeActiveTour() {
  if (!active) return false
  active.destroy()
  return true
}

function isVisible(selector: string) {
  const el = document.querySelector(selector)
  return !!el && el.getClientRects().length > 0
}

export function startTour(name: TourName) {
  closeActiveTour()
  // Solo se explican las cosas que de verdad están en pantalla.
  const steps = TOURS[name].filter((s) => typeof s.element !== "string" || isVisible(s.element))
  if (steps.length === 0) return

  active = driver({
    steps,
    popoverClass: "guia",
    showProgress: steps.length > 1,
    progressText: "{{current}} de {{total}}",
    nextBtnText: "Siguiente",
    prevBtnText: "Atrás",
    doneBtnText: "¡Listo!",
    stagePadding: 6,
    stageRadius: 16,
    overlayOpacity: 0.65,
    onDestroyed: () => {
      active = null
      markSeen(name)
    },
  })
  active.drive()
}
