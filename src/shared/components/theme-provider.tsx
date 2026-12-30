import { createContext, useContext, useLayoutEffect, useMemo, useState } from "react"
import {
    applyTheme, readStoredTheme, resolveTheme, storeTheme,
    type Palette, type Theme, type ThemeId,
} from "@/shared/theme/themes"

interface ThemeContextValue {
    id: ThemeId
    theme: Theme
    custom: Palette
    setTheme: (id: ThemeId, custom?: Palette) => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [stored, setStored] = useState(readStoredTheme)
    const theme = useMemo(() => resolveTheme(stored.id, stored.custom), [stored])

    useLayoutEffect(() => applyTheme(theme), [theme])

    const value = {
        id: stored.id,
        theme,
        custom: stored.custom,
        setTheme: (id: ThemeId, custom = stored.custom) => {
            const next = { id, custom }
            storeTheme(next)
            setStored(next)
        },
    }

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (!context) throw new Error("useTheme debe usarse dentro de ThemeProvider")
    return context
}
