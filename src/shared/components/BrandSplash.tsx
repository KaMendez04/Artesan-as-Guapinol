import { DEFAULT_AVATAR_URL } from "@/shared/constants/brand"

interface BrandSplashProps {
  title?: string
}

/** Pantalla con el logo: al abrir, al entrar y al salir. */
export function BrandSplash({ title }: BrandSplashProps) {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center bg-cover bg-center px-6"
      style={{ backgroundImage: "url('/LoginPhoto.webp')" }}
    >
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 flex flex-col items-center text-center animate-in fade-in duration-500">
        <div className="size-28 overflow-hidden rounded-full border-4 border-white/30 bg-white shadow-2xl">
          <img src={DEFAULT_AVATAR_URL} alt="Artesanías Guapinol" className="size-full object-contain p-2" />
        </div>
        {title && (
          <>
            <h1 className="mt-6 text-3xl font-bold text-white">{title}</h1>
            <p className="mt-2 text-lg text-white/90">Artesanías Guapinol</p>
          </>
        )}
      </div>
      <p className="absolute bottom-8 z-10 text-xs text-white/70">by Katheryn Méndez and Brandon Carrillo</p>
    </div>
  )
}
