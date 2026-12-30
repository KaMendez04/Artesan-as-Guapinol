import { Toaster } from "sileo"
import { useTheme } from "@/shared/components/theme-provider"
import { themeColors } from "@/shared/theme/themes"

/** Avisos con los colores del tema elegido. */
export function ThemedToaster() {
    const { theme } = useTheme()

    return (
        <Toaster
            position="top-right"
            offset={{ top: "calc(1rem + var(--safe-area-inset-top))", right: 16 }}
            options={{
                fill: themeColors(theme).surface,
                styles: {
                    title: "text-foreground!",
                    description: "text-muted-foreground!",
                    badge: "bg-muted!",
                    button: "bg-muted! text-foreground!",
                },
            }}
        />
    )
}
