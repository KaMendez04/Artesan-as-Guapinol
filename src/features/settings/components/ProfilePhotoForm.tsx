import { useRef } from "react"
import { Camera } from "lucide-react"
import { sileo } from "sileo"
import { primaryButtonClass, secondaryButtonClass } from "@/shared/components/ui/field"
import { DEFAULT_AVATAR_URL } from "@/shared/constants/brand"
import { useProfileStore } from "@/shared/store/useProfileStore"

const MAX_SIZE = 2 * 1024 * 1024

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ProfilePhotoForm() {
  const inputRef = useRef<HTMLInputElement>(null)
  const avatarUrl = useProfileStore((s) => s.avatarUrl)
  const setAvatarUrl = useProfileStore((s) => s.setAvatarUrl)
  const resetAvatarUrl = useProfileStore((s) => s.resetAvatarUrl)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      sileo.error({ title: "Eso no es una foto" })
      return
    }
    if (file.size > MAX_SIZE) {
      sileo.error({ title: "La foto es muy pesada", description: "Tiene que pesar menos de 2 MB." })
      return
    }
    try {
      setAvatarUrl(await readAsDataUrl(file))
      sileo.success({ title: "Foto cambiada" })
    } catch {
      sileo.error({ title: "No se pudo usar esa foto", description: "Probá con otra." })
    }
  }

  return (
    <div className="grid gap-4">
      <img
        src={avatarUrl ?? DEFAULT_AVATAR_URL}
        alt="Foto actual"
        className="mx-auto size-28 rounded-full border border-border bg-card object-cover"
      />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      <button type="button" onClick={() => inputRef.current?.click()} className={primaryButtonClass}>
        <Camera className="size-5" />
        Cambiar foto
      </button>
      {avatarUrl && (
        <button type="button" onClick={resetAvatarUrl} className={secondaryButtonClass}>Volver al logo</button>
      )}
    </div>
  )
}
