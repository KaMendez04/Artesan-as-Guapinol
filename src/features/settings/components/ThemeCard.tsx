import { Check } from "lucide-react"
import { cn } from "@/shared/utils"
import { chartColors, themeColors, type Theme } from "@/shared/theme/themes"

const BAR_HEIGHTS = ["55%", "85%", "45%", "100%", "65%", "80%"]

/** Mini vista previa de la app con los colores del tema: letras, gráfica y botón. */
export function ThemePreview({ theme, className }: { theme: Theme; className?: string }) {
  const { bg, surface, text, muted, border } = themeColors(theme)
  return (
    <span aria-hidden className={cn("flex w-full flex-col gap-2 rounded-xl border p-2.5", className)} style={{ background: bg, borderColor: border }}>
      <span className="flex flex-col gap-1.5 rounded-lg border p-2" style={{ background: surface, borderColor: border }}>
        <span className="h-1.5 w-3/5 rounded-full" style={{ background: text }} />
        <span className="h-1.5 w-2/5 rounded-full opacity-60" style={{ background: muted }} />
        <span className="mt-1 flex h-10 items-end gap-1">
          {chartColors(theme).map((color, i) => (
            <span key={i} className="flex-1 rounded-t-sm" style={{ background: color, height: BAR_HEIGHTS[i] }} />
          ))}
        </span>
      </span>
      <span className="h-3 w-1/2 rounded-full" style={{ background: theme.accent }} />
    </span>
  )
}

interface ThemeCardProps {
  theme: Theme
  active: boolean
  onClick: () => void
}

export function ThemeCard({ theme, active, onClick }: ThemeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full flex-col gap-2 rounded-2xl border-2 bg-card p-2 text-left transition active:scale-[0.98]",
        active ? "border-brand" : "border-border"
      )}
    >
      <ThemePreview theme={theme} />
      <span className="px-1 pb-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {theme.label}
          {active && <Check className="size-5 shrink-0 text-brand" />}
        </span>
        <span className="block text-xs text-muted-foreground">{theme.blurb}</span>
      </span>
    </button>
  )
}
