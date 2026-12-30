import { Check, Pipette } from "lucide-react"
import { useTheme } from "@/shared/components/theme-provider"
import { cardClass, chipClass } from "@/shared/components/ui/field"
import { THEMES } from "@/shared/theme/themes"
import { cn } from "@/shared/utils"

const SWATCHES = {
  light: ["#708C3E", "#7D8F69", "#C3AE83", "#8D7C6A", "#6B869A", "#707AA8", "#B0607A", "#C4703F"],
  dark: ["#B4C79C", "#C9D8C5", "#D6C7B2", "#C3AE83", "#B2C3D5", "#A9C3F2", "#E3AFC0", "#E8B08C"],
}

const dotClass = "relative flex size-12 items-center justify-center rounded-full border-2 border-input"

export function CustomThemeEditor() {
  const { custom, setTheme } = useTheme()
  const { dark, accent } = custom
  const swatches = dark ? SWATCHES.dark : SWATCHES.light
  const isOther = !swatches.some((c) => c.toLowerCase() === accent.toLowerCase())
  const change = (color: string) => setTheme("custom", { dark, accent: color })

  return (
    <div className={cn(cardClass, "grid gap-5 p-4")}>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Fondo</legend>
        <div className="grid grid-cols-2 gap-2">
          {[false, true].map((mode) => (
            <button
              key={String(mode)}
              type="button"
              aria-pressed={dark === mode}
              onClick={() => dark !== mode && setTheme("custom", { dark: mode, accent: THEMES[mode ? "olivaNoche" : "oliva"].accent })}
              className={cn(chipClass(dark === mode), "justify-center")}
            >
              {mode ? "Oscuro" : "Blanco"}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">Color</legend>
        <p className="mb-2 text-xs text-muted-foreground">Para botones, detalles y gráficas</p>
        <div className="flex flex-wrap gap-2">
          {swatches.map((color, i) => {
            const active = color.toLowerCase() === accent.toLowerCase()
            return (
              <button key={color} type="button" aria-label={`Color, opción ${i + 1}`} aria-pressed={active} onClick={() => change(color)} className={cn(dotClass, active && "ring-3 ring-brand")} style={{ background: color }}>
                {active && <span className="rounded-full bg-card p-0.5 text-foreground"><Check className="size-5" /></span>}
              </button>
            )
          })}
          <label className={cn(dotClass, "cursor-pointer bg-card", isOther && "ring-3 ring-brand")} style={isOther ? { background: accent } : undefined}>
            <span className="rounded-full bg-card p-0.5"><Pipette className="size-5" /></span>
            <span className="sr-only">Otro color</span>
            <input type="color" value={accent} onChange={(e) => change(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
          </label>
        </div>
      </fieldset>
      <p className="text-xs text-muted-foreground">Si el color no deja leer bien, la app lo ajusta un poquito.</p>
    </div>
  )
}
