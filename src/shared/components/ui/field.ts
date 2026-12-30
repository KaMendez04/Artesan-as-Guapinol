/** Estilo único de los campos: altos y con letra grande para tocar sin fallar. */
export const fieldClass =
  "min-h-13 w-full rounded-2xl border border-input bg-card px-4 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-brand focus:ring-3 focus:ring-brand/20"

const buttonClass =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100"

export const primaryButtonClass =
  `${buttonClass} bg-brand text-brand-foreground hover:bg-brand-strong`

export const secondaryButtonClass = `${buttonClass} bg-brand/10 text-foreground hover:bg-brand/20`

export const dangerButtonClass =
  `${buttonClass} text-red-700 hover:bg-red-500/10 dark:text-red-300`

export const cardClass = "rounded-[1.25rem] border border-border bg-card"

/** Bloque suave de color para la cifra más importante de la pantalla. */
export const heroClass = "rounded-[1.5rem] bg-brand/10"

/** Botoncito de opción; el elegido se pinta suave. */
export const chipClass = (active: boolean) =>
  `inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition active:scale-[0.96] ${
    active
      ? "border-brand bg-brand/12 text-brand font-semibold"
      : "border-border bg-card font-medium text-foreground"
  }`
