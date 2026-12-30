interface BrandSplashProps {
  title?: string
}

/** Foto y logo: al abrir y al salir. Igual a la de index.html y a la de Android (launch_screen.xml). */
export function BrandSplash({ title }: BrandSplashProps) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-[#14261b] bg-cover bg-center px-6"
      style={{ backgroundImage: "linear-gradient(#00000080, #00000080), url('/LoginPhoto.webp')" }}
    >
      <div className="relative">
        <div className="flex size-28 items-center justify-center rounded-full bg-white">
          <img src="/logo-guapinol.webp" alt="Artesanías Guapinol" className="w-[74%]" />
        </div>
        {title && (
          <h1 className="absolute top-full left-1/2 mt-6 -translate-x-1/2 text-3xl font-bold whitespace-nowrap text-white">{title}</h1>
        )}
      </div>
      {title && <p className="absolute bottom-8 text-xs text-white/80">by Katheryn Méndez and Brandon Carrillo</p>}
    </div>
  )
}
