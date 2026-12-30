/**
 * Temas de la app. El fondo siempre es blanco, o gris oscuro (nunca negro); lo que cambia es la paleta:
 * botones, detalles y gráficas salen del color principal (`accent`).
 * Para agregar uno: ponerlo en THEMES y en THEME_GROUPS.
 */
export interface Palette {
  dark: boolean
  /** Botones y detalles; de aquí salen también los colores de las gráficas */
  accent: string
}

export interface Theme extends Palette {
  label: string
  blurb: string
}

export const THEMES = {
  // Verano oliva
  oliva: { label: "Oliva", blurb: "El verde de siempre", dark: false, accent: "#708C3E" },
  salvia: { label: "Salvia", blurb: "Verde suave y fresco", dark: false, accent: "#7D8F69" },
  dorado: { label: "Dorado", blurb: "Arena dorada", dark: false, accent: "#C3AE83" },
  // Beige neutro
  beige: { label: "Beige", blurb: "Neutro y cálido", dark: false, accent: "#8D7C6A" },
  cafe: { label: "Café", blurb: "Café oscuro", dark: false, accent: "#5E4E3F" },
  // Azules de niebla
  bruma: { label: "Bruma", blurb: "Azul grisáceo tranquilo", dark: false, accent: "#6B869A" },
  cielo: { label: "Cielo", blurb: "Azul claro y ligero", dark: false, accent: "#5B78AE" },
  lila: { label: "Lila", blurb: "Lila muy suavecito", dark: false, accent: "#707AA8" },
  agua: { label: "Agua", blurb: "Celeste agua, fresco", dark: false, accent: "#4F7F97" },
  // Oscuros, con los mismos tonos
  olivaNoche: { label: "Oliva noche", blurb: "Oscuro con verde", dark: true, accent: "#B4C79C" },
  cafeNoche: { label: "Café noche", blurb: "Oscuro con beige", dark: true, accent: "#D6C7B2" },
  pizarra: { label: "Pizarra", blurb: "Oscuro con azul gris", dark: true, accent: "#B2C3D5" },
  medianoche: { label: "Medianoche", blurb: "Oscuro con celeste", dark: true, accent: "#A9C3F2" },
} satisfies Record<string, Theme>

export type PresetId = keyof typeof THEMES
export type ThemeId = PresetId | "custom"

export const THEME_GROUPS: { title: string; ids: PresetId[] }[] = [
  { title: "Claros", ids: ["oliva", "salvia", "dorado", "beige", "cafe", "bruma", "cielo", "lila", "agua"] },
  { title: "Oscuros", ids: ["olivaNoche", "cafeNoche", "pizarra", "medianoche"] },
]

function channels(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Mezcla dos colores (0 = todo `a`, 1 = todo `b`). */
function mix(a: string, b: string, amount: number) {
  const target = channels(b)
  return `#${channels(a)
    .map((v, i) => Math.round(v + (target[i] - v) * amount).toString(16).padStart(2, "0"))
    .join("")}`
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** Mínimo para leer bien un texto (WCAG AA es 4.5; se deja un margen). */
const READABLE = 4.8
const INPUT_BORDER = 1.6

/** Aclara u oscurece `color` solo lo necesario para que se lea sobre todos los fondos. */
function readable(color: string, backgrounds: string[], min = READABLE) {
  const passes = (c: string) => backgrounds.every((bg) => contrast(c, bg) >= min)
  const worst = (c: string) => Math.min(...backgrounds.map((bg) => contrast(c, bg)))
  const target = worst("#000000") > worst("#ffffff") ? "#000000" : "#ffffff"
  for (let step = 0; step < 20; step++) {
    const candidate = mix(color, target, step / 20)
    if (passes(candidate)) return candidate
  }
  return target
}

/** Oscurece `color` hasta que `text` se lea encima. */
function darkenFor(text: string, color: string) {
  let result = color
  while (contrast(text, result) < 4.6) result = mix(result, "#000000", 0.03)
  return result
}

/** Color a partir de luz, intensidad y tono (OKLCH); si la pantalla no lo puede mostrar, le baja la intensidad. */
function fromOklch(l: number, chroma: number, hue: number) {
  const angle = (hue * Math.PI) / 180
  for (let c = chroma; ; c -= 0.005) {
    const [a, b] = [Math.max(c, 0) * Math.cos(angle), Math.max(c, 0) * Math.sin(angle)]
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
    const rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ]
    if (c <= 0 || rgb.every((v) => v >= 0 && v <= 1)) {
      return `#${rgb
        .map((v) => Math.min(1, Math.max(0, v)))
        .map((v) => Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, "0"))
        .join("")}`
    }
  }
}

/** Intensidad y tono (OKLCH) de un color. */
function chromaAndHue(hex: string) {
  const [r, g, b] = channels(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { chroma: Math.hypot(x, y), hue: (Math.atan2(y, x) * 180) / Math.PI }
}

/** Cuánto se aleja cada color de la gráfica del tono principal. */
const CHART_HUES = [0, 35, -60, 95, 60, -30]

/**
 * Seis colores para las gráficas, parientes del color principal. Van uno oscuro y uno claro,
 * así los vecinos se distinguen con cualquier paleta y también con daltonismo. Paleta suave, gráfica suave.
 */
export function chartColors({ accent, dark }: Palette) {
  const { chroma, hue } = chromaAndHue(accent)
  const [deep, soft] = dark ? [0.66, 0.84] : [0.6, 0.78]
  const intensity = Math.min(0.095, Math.max(0.06, chroma * 1.3))
  return CHART_HUES.map((offset, i) => fromOklch(i % 2 ? soft : deep, intensity, hue + offset))
}

/** Fondos y letras: iguales en todos los temas, con apenas un toque de la paleta en rellenos y bordes. */
export function themeColors({ dark, accent }: Palette) {
  return dark
    ? { bg: "#212327", surface: "#2B2E33", surface2: mix("#373B41", accent, 0.06), text: "#F2F3F4", muted: "#B6BAC0", border: mix("#454A51", accent, 0.08) }
    : { bg: "#FCFCFC", surface: "#FFFFFF", surface2: mix("#F8F8F8", accent, 0.05), text: "#25282B", muted: "#5F656B", border: mix("#EDEDED", accent, 0.08) }
}

export function resolveTheme(id: ThemeId, custom: Palette): Theme {
  if (id !== "custom") return THEMES[id]
  return { dark: custom.dark, accent: custom.accent, label: "Hecho por vos", blurb: "Elegí tu propio color" }
}

export function themeVariables(palette: Palette): Record<string, string> {
  const t = { ...palette, ...themeColors(palette) }
  const surfaces = [t.bg, t.surface, t.surface2]
  const softAccent = mix(t.surface, t.accent, 0.15)
  const text = readable(t.text, surfaces)
  const muted = readable(t.muted, surfaces)
  const border = t.border
  // Letra blanca en los botones cuando basta con oscurecer un poquito el color; si es claro, letra oscura.
  const whiteText = contrast("#ffffff", t.accent) >= 3
  const accent = whiteText ? darkenFor("#ffffff", t.accent) : t.accent
  const accentText = whiteText ? "#ffffff" : readable(mix(accent, "#000000", 0.8), [accent])

  return {
    "--background": t.bg,
    "--foreground": text,
    "--card": t.surface,
    "--card-foreground": text,
    "--popover": t.surface,
    "--popover-foreground": text,
    "--secondary": t.surface2,
    "--secondary-foreground": text,
    "--muted": t.surface2,
    "--muted-foreground": muted,
    "--accent": t.surface2,
    "--accent-foreground": text,
    "--border": border,
    "--input": readable(border, [t.surface], INPUT_BORDER),
    "--ring": accent,
    "--primary": accent,
    "--primary-foreground": accentText,
    "--brand": accent,
    "--brand-foreground": accentText,
    "--brand-strong": mix(accent, whiteText ? "#000000" : "#ffffff", 0.15),
    "--brand-text": readable(t.accent, [...surfaces, softAccent]),
    "--sidebar": t.surface,
    "--sidebar-foreground": text,
    "--sidebar-accent": t.surface2,
    "--sidebar-accent-foreground": text,
    "--sidebar-border": border,
    ...Object.fromEntries(chartColors(palette).map((color, i) => [`--chart-${i + 1}`, color])),
  }
}

export function applyTheme(t: Palette) {
  const root = document.documentElement
  root.classList.toggle("dark", t.dark)
  root.classList.toggle("light", !t.dark)
  root.style.colorScheme = t.dark ? "dark" : "light"
  for (const [name, value] of Object.entries(themeVariables(t))) root.style.setProperty(name, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors(t).bg)
}

const STORAGE_KEY = "guapinol-tema"

export interface StoredTheme {
  id: ThemeId
  custom: Palette
}

export function readStoredTheme(): StoredTheme {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as StoredTheme | null
    if (saved && (saved.id === "custom" ? saved.custom : saved.id in THEMES)) {
      return { id: saved.id, custom: saved.custom ?? THEMES.oliva }
    }
  } catch {
    // Guardado dañado: se empieza con el de siempre.
  }
  // Quien ya usaba el modo oscuro lo conserva.
  const oldMode = localStorage.getItem("vite-ui-theme")
  const dark = oldMode === "dark" || (oldMode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
  return { id: dark ? "olivaNoche" : "oliva", custom: THEMES.oliva }
}

export function storeTheme(theme: StoredTheme) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(theme))
}
