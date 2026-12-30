import "@fontsource-variable/nunito"
import "@fontsource-variable/quicksand"
import "@fontsource-variable/lora"
import "@fontsource/atkinson-hyperlegible/latin-400.css"
import "@fontsource/atkinson-hyperlegible/latin-700.css"
import "@fontsource/patrick-hand/latin-400.css"

const STORAGE_KEY = "guapinol-letra"
const SYSTEM = "ui-sans-serif, system-ui, sans-serif"

/** Vienen dentro de la app: funcionan sin internet y el teléfono solo carga la elegida. */
export const FONTS = [
  { id: "normal", label: "Normal", blurb: "La de tu teléfono", stack: SYSTEM },
  { id: "redonda", label: "Redonda", blurb: "Suave y amigable", stack: `"Nunito Variable", ${SYSTEM}` },
  { id: "moderna", label: "Moderna", blurb: "Limpia y ancha", stack: `"Quicksand Variable", ${SYSTEM}` },
  { id: "clara", label: "Fácil de leer", blurb: "Hecha para ver mejor", stack: `"Atkinson Hyperlegible", ${SYSTEM}` },
  { id: "clasica", label: "Clásica", blurb: "Como de libro", stack: `"Lora Variable", ui-serif, serif` },
  { id: "mano", label: "A mano", blurb: "Como escrita con lapicero", stack: `"Patrick Hand", ${SYSTEM}` },
] as const

export type FontId = (typeof FONTS)[number]["id"]

export function readStoredFont(): FontId {
  const stored = localStorage.getItem(STORAGE_KEY)
  return FONTS.find((f) => f.id === stored)?.id ?? "normal"
}

/** Cambia la letra de esta app en este teléfono; no toca la del teléfono ni la de otras apps. */
export function applyFont(id: FontId) {
  const font = FONTS.find((f) => f.id === id) ?? FONTS[0]
  document.documentElement.style.setProperty("--font-sans", font.stack)
}

export function storeFont(id: FontId) {
  localStorage.setItem(STORAGE_KEY, id)
  applyFont(id)
}
