import { CalendarIcon } from "lucide-react"
import { useState } from "react"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar } from "@/shared/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import { cn } from "@/shared/utils"
import { fieldClass } from "./field"

interface DateFieldProps {
  id: string
  /** "yyyy-MM-dd" o vacío */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxDate?: Date
}

export function DateField({ id, value, onChange, placeholder = "Elegir fecha", maxDate }: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const selected = value ? parseISO(value) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button id={id} type="button" className={cn(fieldClass, "flex items-center justify-between gap-2 text-left")}>
          <span className={selected ? "first-letter:uppercase" : "text-muted-foreground"}>
            {selected ? format(selected, "EEEE d 'de' MMMM", { locale: es }) : placeholder}
          </span>
          <CalendarIcon className="size-5 shrink-0 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-2xl p-2">
        <Calendar
          mode="single"
          locale={es}
          selected={selected}
          defaultMonth={selected}
          disabled={maxDate && { after: maxDate }}
          onSelect={(date) => {
            if (!date) return
            onChange(format(date, "yyyy-MM-dd"))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
