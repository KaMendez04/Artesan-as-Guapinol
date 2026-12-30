import { Search, X } from "lucide-react"
import { cn } from "@/shared/utils"
import { fieldClass } from "./field"

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}

export function SearchInput({ value, onChange, placeholder, className }: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="search"
        className={cn(fieldClass, "pl-12 pr-12")}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Borrar búsqueda"
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground"
        >
          <X className="size-5" />
        </button>
      )}
    </div>
  )
}
