import { useState } from "react"
import { Check, Copy, MessageCircle } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { sileo } from "sileo"
import { chipClass, primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { FormDialog } from "@/shared/components/ui/form-dialog"
import { cn } from "@/shared/utils"
import { openWhatsapp } from "@/shared/utils/whatsapp"
import type { Category } from "../types/category.types"
import { catalogMessage, getCatalogUrl } from "../utils/share"

interface ShareCatalogDialogProps {
    open: boolean
    onClose: () => void
    /** La categoría que se está viendo, si hay una. */
    category?: Category
}

export function ShareCatalogDialog({ open, onClose, category }: ShareCatalogDialogProps) {
    const [onlyCategory, setOnlyCategory] = useState(true)
    const [copied, setCopied] = useState(false)
    const target = onlyCategory ? category : undefined

    const { data: url, isError } = useQuery({
        queryKey: ["catalog-share", "url", target?.idCategory ?? "general"],
        queryFn: () => getCatalogUrl(target),
        enabled: open,
    })

    const handleCopy = async () => {
        if (!url) return
        try {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
        } catch {
            sileo.error({ title: "No se pudo copiar", description: "Usá el botón de WhatsApp." })
        }
    }

    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title="Compartir catálogo"
            description="El cliente ve fotos y precios sin instalar nada."
        >
            <div className="grid gap-4">
                {category && (
                    <div className="grid grid-cols-2 gap-2">
                        <button type="button" aria-pressed={onlyCategory} onClick={() => setOnlyCategory(true)} className={cn(chipClass(onlyCategory), "justify-center rounded-2xl py-2")}>
                            Solo {category.name}
                        </button>
                        <button type="button" aria-pressed={!onlyCategory} onClick={() => setOnlyCategory(false)} className={cn(chipClass(!onlyCategory), "justify-center rounded-2xl py-2")}>
                            Todo
                        </button>
                    </div>
                )}
                {isError && (
                    <p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-300">
                        No se pudo preparar el enlace. Revisá el internet.
                    </p>
                )}
                <button type="button" disabled={!url} onClick={() => url && openWhatsapp(catalogMessage(url, target))} className={primaryButtonClass}>
                    <MessageCircle className="size-5" />
                    Enviar por WhatsApp
                </button>
                <button type="button" disabled={!url} onClick={handleCopy} className={secondaryButtonClass}>
                    {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
                    {copied ? "¡Copiado!" : "Copiar enlace"}
                </button>
            </div>
        </FormDialog>
    )
}
