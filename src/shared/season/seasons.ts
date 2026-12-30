export type PieceShape = "snow" | "heart" | "petal" | "leaf" | "paper"

export interface Season {
  id: string
  /** [mes, día], ambos incluidos */
  from: [number, number]
  to: [number, number]
  greeting: string
  /** Lo que cae por la pantalla */
  shape: PieceShape
  colors: string[]
  /** Solo el domingo que cae en ese rango: del 15 al 21 siempre es el tercero del mes */
  sunday?: boolean
  /** Navidad lleva luces, Santa y su gorrito; las demás, banderines */
  christmas?: boolean
  /** Gorrito de fiesta en el logo */
  party?: boolean
  fireworks?: boolean
  /** Bandera de Costa Rica junto al saludo */
  flag?: boolean
}

const SNOW = ["#A9CBE6", "#C3DCF0", "#8FB9DB"]
const LIGHTS = ["#D64545", "#E9B23C", "#4C9A5B", "#4A86C5"]

/** Colores de los banderines o las luces. */
export const garlandColors = (season: Season) => (season.christmas ? LIGHTS : season.colors)

const GOLD = ["#DDA92B", "#F0CB62", "#C98A1B"]
const PATRIA = ["#2F5DA8", "#CF3E43", "#7C9BD0"]
const FIESTA = ["#D9546B", "#E0B02F", "#3E9A8A", "#5B83C9"]
const GREEN = ["#5E9C4B", "#86B85F", "#3F7D45"]

/**
 * Calendario de Costa Rica. Salen solas según la fecha; no hay forma de quitarlas desde la app.
 * Se usa la primera que calce: por eso los días especiales van antes que las épocas largas.
 */
const SEASONS: Season[] = [
  // Días especiales
  { id: "ano-nuevo", from: [1, 1], to: [1, 1], greeting: "¡Feliz Año Nuevo!", shape: "paper", colors: GOLD, party: true, fireworks: true },
  { id: "boyero", from: [3, 8], to: [3, 14], sunday: true, greeting: "¡Feliz Día del Boyero!", shape: "paper", colors: ["#D9732E", "#CF3E43", "#3E8FB0", "#E0B02F"] },
  { id: "santamaria", from: [4, 11], to: [4, 11], greeting: "¡Feliz Día de Juan Santamaría!", shape: "paper", colors: PATRIA, flag: true },
  { id: "trabajo", from: [5, 1], to: [5, 1], greeting: "¡Feliz Día del Trabajo!", shape: "paper", colors: PATRIA, flag: true },
  { id: "padres", from: [6, 15], to: [6, 21], sunday: true, greeting: "¡Feliz Día del Padre!", shape: "paper", colors: ["#3F6FA8", "#6FA0CF", "#3E9A8A"] },
  { id: "arbol", from: [6, 15], to: [6, 15], greeting: "¡Feliz Día del Árbol!", shape: "leaf", colors: GREEN },
  { id: "anexion", from: [7, 25], to: [7, 25], greeting: "¡Feliz Día de la Anexión de Guanacaste!", shape: "leaf", colors: GREEN },
  { id: "virgen", from: [8, 2], to: [8, 2], greeting: "Día de la Virgen de los Ángeles", shape: "petal", colors: ["#7FB0DC", "#A9CBE6", "#E3C25A"] },
  { id: "cultura-afro", from: [8, 31], to: [8, 31], greeting: "¡Feliz Día de la Cultura Afrocostarricense!", shape: "paper", colors: ["#C8393B", "#E0B02F", "#3F8A4B"] },
  { id: "ninez", from: [9, 9], to: [9, 9], greeting: "¡Feliz Día de la Niñez!", shape: "paper", colors: FIESTA },
  { id: "independencia", from: [9, 15], to: [9, 15], greeting: "¡Feliz Día de la Independencia!", shape: "paper", colors: PATRIA, flag: true },
  { id: "culturas", from: [10, 12], to: [10, 12], greeting: "¡Feliz Día de las Culturas!", shape: "paper", colors: ["#D9732E", "#3E9A8A", "#8A5BB0", "#E0B02F"] },
  { id: "ejercito", from: [12, 1], to: [12, 1], greeting: "¡Un país de paz, sin ejército!", shape: "paper", colors: PATRIA, flag: true },
  { id: "fin-de-ano", from: [12, 31], to: [12, 31], greeting: "¡Feliz fin de año!", shape: "paper", colors: GOLD, party: true, fireworks: true },
  // Épocas
  { id: "navidad", from: [12, 2], to: [12, 30], greeting: "¡Feliz Navidad!", shape: "snow", colors: SNOW, christmas: true },
  { id: "amor", from: [2, 1], to: [2, 14], greeting: "¡Feliz Día del Amor y la Amistad!", shape: "heart", colors: ["#D9546B", "#EE8FA0", "#C23B55"] },
  { id: "verano", from: [3, 1], to: [3, 31], greeting: "¡Ya florecen los corteza amarilla!", shape: "petal", colors: ["#EBB92E", "#F3D064", "#DDA21C"] },
  { id: "guanacaste", from: [7, 15], to: [7, 31], greeting: "¡Que viva Guanacaste!", shape: "leaf", colors: GREEN },
  { id: "madres", from: [8, 1], to: [8, 15], greeting: "¡Feliz Día de la Madre!", shape: "petal", colors: ["#DE7BA2", "#EFA9C3", "#B98BD0"] },
  { id: "patria", from: [9, 1], to: [9, 15], greeting: "¡Que viva Costa Rica!", shape: "paper", colors: PATRIA, flag: true },
  { id: "mascaradas", from: [10, 20], to: [10, 31], greeting: "¡Que vivan las mascaradas!", shape: "paper", colors: ["#D9732E", "#8A5BB0", "#3E9A8A", "#E0B02F"] },
]

const dayNumber = ([month, day]: [number, number]) => month * 100 + day

export function getSeason(date = new Date()): Season | null {
  const today = dayNumber([date.getMonth() + 1, date.getDate()])
  return SEASONS.find((s) =>
    today >= dayNumber(s.from) && today <= dayNumber(s.to) && (!s.sunday || date.getDay() === 0)
  ) ?? null
}

export interface Birthday {
  /** "MM-DD", o null si la persona no lo ha puesto */
  day: string | null
  name: string | null
}

/** El 29 de febrero se celebra el 28 cuando el año no es bisiesto. */
export function isBirthday(day: string | null | undefined, date = new Date()) {
  if (!day) return false
  const [month, dayOfMonth] = day.split("-").map(Number)
  const lastDay = new Date(date.getFullYear(), month, 0).getDate()
  return date.getMonth() + 1 === month && date.getDate() === Math.min(dayOfMonth, lastDay)
}

export function birthdaySeason(name: string | null): Season {
  const firstName = name?.trim().split(/\s+/)[0]
  return {
    id: "cumpleanos",
    from: [1, 1],
    to: [12, 31],
    greeting: firstName ? `¡Feliz cumpleaños, ${firstName}!` : "¡Feliz cumpleaños!",
    shape: "paper",
    colors: FIESTA,
    party: true,
  }
}
