/**
 * Quita la pantalla de inicio (#inicio, en index.html) cuando ya hay algo dibujado debajo.
 * Es una sola capa fuera de React para que no parpadee mientras se revisa la sesión.
 */
export function hideLaunchScreen() {
  const screen = document.getElementById("inicio")
  if (!screen || screen.dataset.leaving) return
  screen.dataset.leaving = "true"
  document.body.style.background = ""
  // Dos cuadros: el primero dibuja la pantalla nueva, el segundo ya la muestra
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      screen.style.opacity = "0"
      window.setTimeout(() => screen.remove(), 250)
    })
  )
}
