import type { DriveStep } from "driver.js"

export type TourName = "inicio" | "ventas" | "venta" | "pedidos" | "categorias" | "categoria" | "compras" | "reportes" | "ajustes"

const step = (id: string, title: string, description: string): DriveStep => ({
  element: `[data-tour="${id}"]`,
  popover: { title, description },
})

export const TOURS: Record<TourName, DriveStep[]> = {
  inicio: [
    { popover: { title: "¡Hola!", description: "Te muestro la app en unos pasos. Podés salir cuando querás con la X." } },
    step("acciones", "Lo de todos los días", "Desde aquí anotás una venta o abrís el catálogo con un solo toque."),
    step("pendientes", "Tus entregas", "Aquí ves los pedidos atrasados y los que hay que entregar pronto."),
    step("menu", "El menú", "Tocá las tres rayitas para ir a ventas, pedidos, reportes y todo lo demás."),
    step("ayuda", "¿Dudas?", "Tocá este botón en cualquier pantalla y te la explico de nuevo."),
  ],
  ventas: [
    step("nueva-venta", "Anotar una venta", "Tocá el +, elegí el lugar y la fecha. Después agregás lo que vendiste."),
    step("filtros-ventas", "Filtros", "Tocá aquí para ver solo un lugar, una semana, un mes o un año."),
    step("lista-ventas", "Tus ventas", "Tocá una para ver los artículos o agregar más."),
  ],
  venta: [
    step("agregar-articulo", "Agregar artículos", "Anotá aquí cada cosa que vendiste en este lugar."),
    step("resumen-venta", "Cuánto va", "El total vendido. Tocá para ver cuánto te deben, la ganancia, el efectivo y el SINPE."),
    step("articulos-venta", "Corregir algo", "Tocá un artículo para cambiarlo o borrarlo."),
    step("borrar-venta", "Si te equivocaste", "Aquí borrás la venta completa. Antes te pregunta, por si acaso."),
  ],
  pedidos: [
    step("nuevo-pedido", "Anotar un pedido", "Tocá el + y escribí qué te pidieron, para quién y para cuándo."),
    step("estados-pedido", "Filtros", "Salen los pendientes. Tocá aquí para ver los entregados, los cancelados o todos."),
    step("lista-pedidos", "Lo más urgente primero", "Salen ordenados por fecha de entrega. El botón de cada pedido lo pasa al siguiente paso."),
  ],
  categorias: [
    step("lista-categorias", "Tus categorías", "Tocá una para ver sus productos, o para agregar más ahí."),
    step("nueva-categoria", "Crear una categoría", "Tocá el + y poné el nombre. La foto es opcional."),
    step("compartir-catalogo", "Compartir con clientes", "Mandá el catálogo por WhatsApp. El cliente ve las fotos y precios sin instalar nada."),
  ],
  categoria: [
    step("nuevo-producto", "Agregar un producto", "Tocá el + y poné la foto, el nombre y el precio."),
    step("lista-productos", "Tus productos", "Tocá uno para editarlo, compartirlo u ocultarlo."),
    step("editar-categoria", "Editar la categoría", "Aquí le cambiás el nombre o la foto, o la ocultás a los clientes."),
    step("compartir-categoria", "Compartir", "Mandá solo esta categoría por WhatsApp."),
  ],
  compras: [
    step("nueva-compra", "Anotar una compra", "Tocá el + y guardá lo que gastás en materiales. Se resta en los reportes."),
    step("lista-compras", "Corregir una compra", "Tocá una para editarla o borrarla."),
  ],
  reportes: [
    step("periodo", "Elegí el periodo", "Tocá el mes que querés ver. Arriba podés cambiar a semanas."),
    step("resumen-reporte", "Tu tiquete", "Arriba lo que te quedó. Abajo, lo que vendiste y lo que gastaste."),
    step("grafica-reporte", "Cuándo vendiste más", "Tocá una barra para ver cuánto fue."),
    step("descargar-reporte", "Guardarlo en PDF", "Tocá aquí para descargar este reporte, imprimirlo o mandarlo."),
  ],
  ajustes: [
    step("apariencia", "Ponela a tu gusto", "Elegí un tema claro u oscuro, o hacé el tuyo."),
    step("lugares", "Lugares de venta", "Entrá para cambiarles el nombre o quitar los que ya no usás."),
    step("contrasena", "Tu contraseña", "Podés cambiarla cuando querás. Es opcional."),
  ],
}
