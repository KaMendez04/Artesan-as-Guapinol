import { useState } from "react"
import { Cake, Camera, DoorOpen, HelpCircle, ImageIcon, KeyRound, MapPin, MessageCircle, Type, UserPlus } from "lucide-react"
import { useNavigate, useOutletContext } from "react-router-dom"
import type { AppOutletContext } from "@/shared/components/layout/AppLayout"
import { PageHeader } from "@/shared/components/layout/PageHeader"
import { cardClass, dangerButtonClass } from "@/shared/components/ui/field"
import { FormDialog } from "@/shared/components/ui/form-dialog"
import { resetTours } from "@/shared/tour/tour"
import { useTour } from "@/shared/tour/useTour"
import { cn } from "@/shared/utils"
import { AppearanceSettings } from "../components/AppearanceSettings"
import { BirthdayForm } from "../components/BirthdayForm"
import { ChangePasswordForm } from "../components/ChangePasswordForm"
import { CreateUserForm } from "../components/CreateUserForm"
import { FontPicker } from "../components/FontPicker"
import { ProfilePhotoForm } from "../components/ProfilePhotoForm"
import { SettingsRow } from "../components/SettingsRow"
import { StoreBannerForm } from "../components/StoreBannerForm"
import { StorePhoneForm } from "../components/StorePhoneForm"

const DIALOGS = {
  birthday: { title: "Tu cumpleaños", Form: BirthdayForm },
  font: { title: "Tipo de letra", Form: FontPicker },
  banner: { title: "Portada del catálogo", Form: StoreBannerForm },
  photo: { title: "Foto de la app", Form: ProfilePhotoForm },
  phone: { title: "WhatsApp del catálogo", Form: StorePhoneForm },
  password: { title: "Cambiar contraseña", Form: ChangePasswordForm },
  user: { title: "Crear usuario", Form: CreateUserForm },
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-2">
      <h2 className="px-1 text-base font-semibold">{title}</h2>
      <div className={cn(cardClass, "divide-y divide-border overflow-hidden")}>{children}</div>
    </section>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const { requestLogout } = useOutletContext<AppOutletContext>()
  const [openDialog, setOpenDialog] = useState<keyof typeof DIALOGS | null>(null)
  const dialog = openDialog && DIALOGS[openDialog]
  useTour("ajustes", !openDialog)

  const handleShowTours = () => {
    resetTours()
    navigate("/app")
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-6 animate-in fade-in duration-300">
      <PageHeader title="Ajustes" tour="ajustes" />

      <Group title="Apariencia">
        <AppearanceSettings />
        <SettingsRow icon={Type} title="Tipo de letra" description="Solo cambia dentro de esta app" onClick={() => setOpenDialog("font")} />
      </Group>

      <Group title="Tu negocio">
        <SettingsRow icon={MapPin} title="Lugares de venta" description="Cambiar el nombre o quitar uno" tourId="lugares" onClick={() => navigate("/app/ajustes/lugares")} />
        <SettingsRow icon={ImageIcon} title="Portada del catálogo" description="La foto de arriba que ven los clientes" onClick={() => setOpenDialog("banner")} />
        <SettingsRow icon={MessageCircle} title="WhatsApp del catálogo" description="A dónde escriben los clientes" onClick={() => setOpenDialog("phone")} />
        <SettingsRow icon={Camera} title="Foto de la app" description="La que sale arriba, junto a la campana" onClick={() => setOpenDialog("photo")} />
      </Group>

      <Group title="Tu cuenta">
        <SettingsRow icon={Cake} title="Tu cumpleaños" description="Ese día la app te celebra" onClick={() => setOpenDialog("birthday")} />
        <SettingsRow icon={KeyRound} title="Cambiar contraseña" description="Solo si querés" tourId="contrasena" onClick={() => setOpenDialog("password")} />
        <SettingsRow icon={UserPlus} title="Crear usuario" description="Para que otra persona pueda entrar" onClick={() => setOpenDialog("user")} />
      </Group>

      <Group title="Ayuda">
        <SettingsRow icon={HelpCircle} title="Ver las guías de nuevo" description="La app te explica cada pantalla" onClick={handleShowTours} />
      </Group>

      <button type="button" onClick={requestLogout} className={dangerButtonClass}>
        <DoorOpen className="size-5" />
        Cerrar sesión
      </button>

      {dialog && (
        <FormDialog open onClose={() => setOpenDialog(null)} title={dialog.title}>
          <dialog.Form />
        </FormDialog>
      )}
    </div>
  )
}
