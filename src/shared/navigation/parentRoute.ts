/**
 * Pantalla "de arriba" según el orden del sistema, no según lo último que se vio.
 * Devuelve null cuando ya no hay nada antes (ahí se pregunta si cerrar la app).
 */
export function getParentRoute(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/"

  if (path === "/" || path === "/app" || path === "/login") return null
  if (path === "/recuperar" || path === "/nueva-contrasena") return "/login"
  if (path.startsWith("/app/ventas/")) return "/app/ventas"
  if (path.startsWith("/app/catalogo/")) return "/app/catalogo"
  if (path.startsWith("/app/ajustes/")) return "/app/ajustes"
  if (path.startsWith("/app/")) return "/app"

  const publicCategory = path.match(/^(\/v\/[^/]+)\/[^/]+$/)
  if (publicCategory) return publicCategory[1]

  return null
}
