import { ChartPie, ClipboardList, House, Layers, ReceiptText, ShoppingCart } from "lucide-react"

export const NAV_ITEMS = [
  { title: "Inicio", url: "/app", icon: House },
  { title: "Ventas", url: "/app/ventas", icon: ReceiptText },
  { title: "Reportes", url: "/app/reportes", icon: ChartPie },
  { title: "Catálogo", url: "/app/catalogo", icon: Layers },
  { title: "Pedidos", url: "/app/pedidos", icon: ClipboardList },
  { title: "Compras", url: "/app/compras", icon: ShoppingCart },
]

export function isActiveRoute(pathname: string, url: string) {
  if (url === "/app") return pathname === "/app"
  return pathname === url || pathname.startsWith(`${url}/`)
}
