import { useState } from "react"
import { ChevronRight, MapPin } from "lucide-react"
import { usePlaces } from "@/features/sales/hooks/usePlace"
import { isPlaceVisible, type Place } from "@/features/sales/services/place.service"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { EmptyState } from "@/shared/components/ui/empty-state"
import { cardClass } from "@/shared/components/ui/field"
import { Skeleton } from "@/shared/components/ui/skeleton"
import { cn } from "@/shared/utils"
import { EditPlaceDialog } from "../components/EditPlaceDialog"

export default function PlacesPage() {
  const { data = [], isLoading } = usePlaces()
  const [editing, setEditing] = useState<Place | null>(null)
  const places = data.filter(isPlaceVisible)

  return (
    <div className="mx-auto grid max-w-3xl gap-4 animate-in fade-in duration-300">
      <PageHeader title="Lugares de venta" subtitle="Tocá uno para editarlo" />

      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : places.length === 0 ? (
        <EmptyState icon={MapPin} title="Todavía no hay lugares" description="Se crean al anotar una venta." />
      ) : (
        <ul className={cn(cardClass, "divide-y divide-border overflow-hidden")}>
          {places.map((place) => (
            <li key={place.idPlace}>
              <button type="button" onClick={() => setEditing(place)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted">
                <MapPin className="size-5 shrink-0 text-brand" />
                <span className="min-w-0 flex-1 text-sm font-semibold break-words">{place.name}</span>
                <ChevronRight className="size-5 shrink-0 opacity-40" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <EditPlaceDialog place={editing} others={places.filter((p) => p.idPlace !== editing.idPlace)} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}
