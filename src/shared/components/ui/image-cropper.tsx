import { useState } from "react"
import { Check, RotateCw, X, ZoomIn, ZoomOut } from "lucide-react"
import { Dialog } from "radix-ui"
import Cropper, { type Area } from "react-easy-crop"
import { sileo } from "sileo"
import { getCroppedImg } from "@/shared/utils/image"

interface ImageCropperProps {
  image: string
  aspect?: number
  onCropComplete: (croppedImage: Blob) => void
  onCancel: () => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 3

const iconButtonClass =
  "flex size-12 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/15 active:scale-95 disabled:opacity-50"

/** Editor de foto a pantalla completa: se mueve y se acerca con los dedos. */
export function ImageCropper({ image, aspect = 1, onCropComplete, onCancel }: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [rotation, setRotation] = useState(0)
  const [area, setArea] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)

  const handleDone = async () => {
    if (!area) return
    setSaving(true)
    try {
      const blob = await getCroppedImg(image, area, rotation)
      if (!blob) throw new Error("Foto vacía")
      onCropComplete(blob)
    } catch {
      sileo.error({ title: "No se pudo usar la foto", description: "Probá con otra." })
      setSaving(false)
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !saving && onCancel()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-60 flex flex-col bg-black pt-(--safe-area-inset-top) pb-(--safe-area-inset-bottom) text-white outline-none"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <button type="button" onClick={onCancel} disabled={saving} aria-label="Cancelar" className={iconButtonClass}>
              <X className="size-7" />
            </button>
            <Dialog.Title className="sr-only">Ajustar foto</Dialog.Title>
            <button
              type="button"
              onClick={handleDone}
              disabled={saving || !area}
              className="flex min-h-12 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-strong active:scale-95 disabled:opacity-60"
            >
              <Check className="size-5" />
              {saving ? "Un momento…" : "Listo"}
            </button>
          </div>

          <div className="relative min-h-0 flex-1">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspect}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              // onCropComplete llega con la posición vieja al alejar o girar; este siempre trae la que se ve.
              onCropAreaChange={(_, pixels) => setArea(pixels)}
              style={{ containerStyle: { background: "#000" }, cropAreaStyle: { color: "rgb(0 0 0 / 0.65)" } }}
            />
          </div>

          <div className="mx-auto flex w-full max-w-lg items-center gap-3 px-4 py-4">
            <ZoomOut className="size-6 shrink-0" aria-hidden />
            <input
              type="range"
              aria-label="Acercar o alejar"
              value={zoom}
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.05}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-12 min-w-0 flex-1 cursor-pointer accent-white"
            />
            <ZoomIn className="size-6 shrink-0" aria-hidden />
            <button type="button" onClick={() => setRotation((r) => (r + 90) % 360)} aria-label="Girar foto" className={iconButtonClass}>
              <RotateCw className="size-7" />
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
