import { useState } from "react"
import { Check } from "lucide-react"
import { FONTS, readStoredFont, storeFont, type FontId } from "@/shared/theme/fonts"
import { cn } from "@/shared/utils"

/** Cada opción se muestra con su propia letra. */
export function FontPicker() {
  const [selected, setSelected] = useState(readStoredFont)

  const choose = (id: FontId) => {
    storeFont(id)
    setSelected(id)
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {FONTS.map(({ id, label, blurb, stack }) => (
        <button
          key={id}
          type="button"
          aria-pressed={selected === id}
          onClick={() => choose(id)}
          style={{ fontFamily: stack }}
          className={cn(
            "grid content-start gap-1 rounded-2xl border-2 bg-card p-4 text-left transition active:scale-[0.98]",
            selected === id ? "border-brand" : "border-border"
          )}
        >
          <span aria-hidden className="text-4xl leading-tight font-bold text-brand">Aa</span>
          <span className="flex items-center gap-1.5 text-base font-semibold">
            {label}
            {selected === id && <Check className="size-5 shrink-0 text-brand" />}
          </span>
          <span className="text-xs text-muted-foreground">{blurb}</span>
        </button>
      ))}
    </div>
  )
}
