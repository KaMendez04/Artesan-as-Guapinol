import { ChevronRight, type LucideIcon } from "lucide-react"

interface SettingsRowProps {
  icon: LucideIcon
  title: string
  description: string
  onClick: () => void
  tourId?: string
}

export function SettingsRow({ icon: Icon, title, description, onClick, tourId }: SettingsRowProps) {
  return (
    <button type="button" onClick={onClick} data-tour={tourId} className="flex min-h-18 w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-muted">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand/12">
        <Icon className="size-5 text-brand" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 opacity-50" />
    </button>
  )
}
