interface AuthCardProps {
  title: string
  description?: string
  children: React.ReactNode
}

/** Tarjeta sobre la foto de fondo, igual en entrar, recuperar y contraseña nueva. */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div
      className="light relative flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-8"
      style={{ backgroundImage: "url('/LoginPhoto.webp')" }}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 text-gray-900 shadow-2xl sm:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold">{title}</h1>
          {description && <p className="mt-2 text-sm text-gray-700">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}

export function FormError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
      {message}
    </p>
  )
}
