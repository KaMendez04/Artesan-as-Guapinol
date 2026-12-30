import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { X } from "lucide-react"

interface FormDialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
}

/**
 * Ventana para formularios. En teléfono sube desde abajo y ocupa el ancho;
 * en pantallas grandes sale centrada.
 */
export function FormDialog({ open, onClose, title, description, children }: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="top-auto bottom-0 flex max-h-[92dvh] max-w-full translate-y-0 flex-col gap-0 rounded-t-[1.75rem] rounded-b-none border-0 bg-card p-0 sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-3xl"
      >
        <span aria-hidden className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-border sm:hidden" />
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <DialogTitle className="text-2xl leading-tight font-bold">{title}</DialogTitle>
            <DialogDescription className={description ? "mt-1 text-sm text-muted-foreground" : "sr-only"}>
              {description ?? title}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mt-1 -mr-1 flex size-11 shrink-0 items-center justify-center rounded-full bg-muted"
          >
            <X className="size-6" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pt-1 pb-[calc(1.25rem+var(--safe-area-inset-bottom))]">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface FieldProps {
  label: string
  htmlFor?: string
  hint?: string
  children: React.ReactNode
}

export function Field({ label, htmlFor, hint, children }: FieldProps) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-semibold">{label}</label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  )
}
