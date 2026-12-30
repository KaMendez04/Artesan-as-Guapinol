import "./App.css"
import { useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom"
import { openedFromRecoveryLink } from "@/lib/supabase"
import { ThemedToaster } from "@/shared/components/ui/themed-toaster"
import AppLayout from "@/shared/components/layout/AppLayout"
import ProtectedRoute from "@/shared/components/layout/ProtectedRoute"
import DashboardPage from "@/features/dashboard/pages/DashboardPage"
import CatalogPage from "@/features/catalog/pages/CatalogPage"
import CategoryPage from "@/features/catalog/pages/CategoryPage"
import PublicCatalogPage from "@/features/catalog/pages/PublicCatalogPage"
import SalesPage from "./features/sales/pages/SalesPage"
import SaleDetailPage from "./features/sales/pages/SaleDetailPage"
import ReportsPage from "./features/reports/pages/ReportsPage"
import SettingsPage from "./features/settings/pages/SettingsPage"
import ThemesPage from "./features/settings/pages/ThemesPage"
import PlacesPage from "./features/settings/pages/PlacesPage"
import PurchasesPage from "./features/purchases/pages/PurchasesPage"
import PedidosPage from "./features/pedidos/pages/PedidosPage"
import LoginPage from "./features/auth/pages/LoginPage"
import RecoverPasswordPage from "./features/auth/pages/RecoverPasswordPage"
import NewPasswordPage from "./features/auth/pages/NewPasswordPage"
import GoodbyePage from "./features/auth/pages/GoodbyePage"
import { HardwareBackButton } from "@/shared/components/HardwareBackButton"
import { SeasonOverlay } from "@/shared/season/SeasonOverlay"
import { NotificationHandler } from "@/shared/components/NotificationHandler"
import { hideLaunchScreen } from "@/shared/utils/launchScreen"

/** Si Supabase manda el enlace de recuperar a la raíz, igual llega a donde debe. */
function RootRedirect() {
  const { hash } = useLocation()
  if (openedFromRecoveryLink) return <Navigate to={{ pathname: "/nueva-contrasena", hash }} replace />
  return <Navigate to="/login" replace />
}

/** El inicio de sesión y la app privada la quitan solos, cuando ya revisaron la sesión. */
function LaunchScreenGuard() {
  const { pathname } = useLocation()
  const checksSession = pathname === "/" || pathname === "/login" || pathname.startsWith("/app")
  useEffect(() => {
    if (!checksSession) hideLaunchScreen()
  }, [checksSession])
  return null
}

/** Dirección vieja de una categoría. */
function OldCategoryRedirect() {
  const { id } = useParams()
  return <Navigate to={`/app/catalogo/${id}`} replace />
}

function App() {
  return (
    <Router>
      <LaunchScreenGuard />
      <HardwareBackButton />
      <NotificationHandler />
      <ThemedToaster />
      <SeasonOverlay />

      <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Entrar */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/recuperar" element={<RecoverPasswordPage />} />
        <Route path="/nueva-contrasena" element={<NewPasswordPage />} />
        <Route path="/hasta-pronto" element={<GoodbyePage />} />

        {/* App privada */}
        <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="ventas" element={<SalesPage />} />
          <Route path="ventas/:idSale" element={<SaleDetailPage />} />
          <Route path="catalogo" element={<CatalogPage />} />
          <Route path="catalogo/:id" element={<CategoryPage />} />
          <Route path="catalogo/:id/productos" element={<OldCategoryRedirect />} />
          <Route path="reportes" element={<ReportsPage />} />
          <Route path="compras" element={<PurchasesPage />} />
          <Route path="pedidos" element={<PedidosPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="ajustes/temas" element={<ThemesPage />} />
          <Route path="ajustes/lugares" element={<PlacesPage />} />
        </Route>

        {/* Públicas */}
        <Route path="/v/:token" element={<PublicCatalogPage />} />
        <Route path="/v/:token/:id" element={<PublicCatalogPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  )
}

export default App
