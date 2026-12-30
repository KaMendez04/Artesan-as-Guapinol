import { sileo } from "sileo"
import { ImageUpload } from "@/shared/components/ui/image-upload"
import { CATALOG_BANNER_ASPECT } from "@/shared/constants/brand"
import { saveErrorDescription } from "@/shared/utils/dbError"
import { useSaveStoreBanner, useStoreBanner } from "../hooks/useStoreBanner"

export function StoreBannerForm() {
  const { data: bannerUrl } = useStoreBanner()
  const { mutate } = useSaveStoreBanner()

  const handleChange = (url: string | null) =>
    mutate(url, {
      onSuccess: () => sileo.success({ title: url ? "Portada cambiada" : "Volvió la portada de siempre" }),
      onError: (error) => sileo.error({ title: "No se guardó", description: saveErrorDescription(error) }),
    })

  return (
    <div className="grid gap-3">
      <ImageUpload id="store-banner" value={bannerUrl} onChange={handleChange} aspect={CATALOG_BANNER_ASPECT} />
      <p className="text-sm text-muted-foreground">
        Es la foto de arriba del catálogo que ven los clientes. Si la quitás, vuelve la de siempre.
      </p>
    </div>
  )
}
