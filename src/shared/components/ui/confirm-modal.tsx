import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog"
import { primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { AlertTriangle } from "lucide-react"
import { cn } from "@/shared/utils"

interface ConfirmModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
    title?: string
    description?: string
    confirmText?: string
    cancelText?: string
    variant?: "default" | "destructive"
    isLoading?: boolean
}

export function ConfirmModal({
    open,
    onOpenChange,
    onConfirm,
    title = "Confirmar acción",
    description = "Esta acción no se puede deshacer.",
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    variant = "destructive",
    isLoading = false
}: ConfirmModalProps) {
    const destructive = variant === "destructive"

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="rounded-3xl border-0 bg-card p-6 sm:max-w-[420px]">
                <DialogHeader className="items-center gap-3 text-center sm:text-center">
                    <div className={cn(
                        "flex size-14 items-center justify-center rounded-full",
                        destructive ? "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300" : "bg-brand/10 text-brand"
                    )}>
                        <AlertTriangle className="size-7" />
                    </div>
                    <DialogTitle className="text-2xl leading-tight font-bold">{title}</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">{description}</DialogDescription>
                </DialogHeader>

                <div className="mt-2 grid gap-3">
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={cn(primaryButtonClass, destructive && "bg-red-700 text-white shadow-none hover:bg-red-800")}
                    >
                        {isLoading ? "Un momento…" : confirmText}
                    </button>
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className={secondaryButtonClass}
                    >
                        {cancelText}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
