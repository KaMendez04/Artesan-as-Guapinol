import { PageHeader } from "@/shared/components/layout/PageHeader"
import { useTheme } from "@/shared/components/theme-provider"
import { resolveTheme, THEME_GROUPS, THEMES } from "@/shared/theme/themes"
import { CustomThemeEditor } from "../components/CustomThemeEditor"
import { ThemeCard } from "../components/ThemeCard"

const gridClass = "grid grid-cols-2 gap-3 sm:grid-cols-3"

export default function ThemesPage() {
  const { id, custom, setTheme } = useTheme()

  return (
    <div className="mx-auto grid max-w-3xl gap-6 animate-in fade-in duration-300">
      <PageHeader title="Temas" subtitle="Tocá uno y la app cambia al instante" />

      {THEME_GROUPS.map(({ title, ids }) => (
        <section key={title} className="grid gap-3">
          <h2 className="text-base font-semibold">{title}</h2>
          <div className={gridClass}>
            {ids.map((themeId) => (
              <ThemeCard key={themeId} theme={THEMES[themeId]} active={id === themeId} onClick={() => setTheme(themeId)} />
            ))}
          </div>
        </section>
      ))}

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">Hecho por vos</h2>
        <div className={gridClass}>
          <ThemeCard theme={resolveTheme("custom", custom)} active={id === "custom"} onClick={() => setTheme("custom")} />
        </div>
        {id === "custom" && <CustomThemeEditor />}
      </section>
    </div>
  )
}
