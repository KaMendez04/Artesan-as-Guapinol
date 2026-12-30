import { useState } from "react"
import { Check, MapPin, Plus } from "lucide-react"
import { sileo } from "sileo"
import { SearchInput } from "@/shared/components/ui/search-input"
import { secondaryButtonClass } from "@/shared/components/ui/field"
import { cn } from "@/shared/utils"
import { useCreatePlace, usePlaces } from "../hooks/usePlace"
import { isPlaceVisible } from "../services/place.service"

interface PlacePickerProps {
  value: number | null
  onChange: (idPlace: number | null) => void
}

/** Un solo campo para buscar, elegir o crear un lugar. Se editan y borran en Ajustes. */
export function PlacePicker({ value, onChange }: PlacePickerProps) {
  const { data: allPlaces = [], isLoading } = usePlaces()
  const { mutate: createPlace, isPending: creating } = useCreatePlace()
  const [search, setSearch] = useState("")

  const places = allPlaces.filter(isPlaceVisible)
  const query = search.trim().toLowerCase()
  const matches = places.filter((p) => p.name.toLowerCase().includes(query))
  const exactExists = places.some((p) => p.name.trim().toLowerCase() === query)

  const handleCreate = () =>
    createPlace(search, {
      onSuccess: (place) => {
        onChange(place.idPlace)
        setSearch("")
      },
      onError: () =>
        sileo.error({ title: "No se pudo crear el lugar", description: "Revisá el internet e intentá otra vez." }),
    })

  return (
    <div className="grid gap-2">
      <SearchInput value={search} onChange={setSearch} placeholder="Buscar o escribir uno nuevo" />

      {query && !exactExists && (
        <button type="button" onClick={handleCreate} disabled={creating} className={cn(secondaryButtonClass, "border-brand text-brand")}>
          <Plus className="size-5 shrink-0" />
          <span className="truncate">{creating ? "Creando…" : `Crear “${search.trim()}”`}</span>
        </button>
      )}

      <ul className="grid max-h-64 gap-2 overflow-y-auto">
        {matches.map((place) => {
          const selected = place.idPlace === value
          return (
            <li
              key={place.idPlace}
              className={cn(
                "flex items-center rounded-2xl border",
                selected ? "border-brand bg-brand/10" : "border-border"
              )}
            >
              <button
                type="button"
                onClick={() => onChange(place.idPlace)}
                aria-pressed={selected}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-4 py-2 text-left text-sm font-medium"
              >
                {selected ? <Check className="size-5 shrink-0 text-brand" /> : <MapPin className="size-5 shrink-0 opacity-50" />}
                <span className="break-words">{place.name}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {!isLoading && places.length === 0 && !query && (
        <p className="py-2 text-sm text-muted-foreground">Escribí el nombre del primer lugar donde vendés.</p>
      )}
    </div>
  )
}
