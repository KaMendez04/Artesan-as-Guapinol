import { useId } from "react"
import { cn } from "@/shared/utils"
import { garlandColors, type Season } from "./seasons"
import { useSeason } from "./useSeason"

const STEP = 26
const DIP = 9

/** Tira de luces (Navidad) o de banderines (las demás épocas) que cuelga de un borde. */
export function SeasonGarland({ className }: { className?: string }) {
  const id = useId()
  const season = useSeason()
  if (!season) return null

  const colors = garlandColors(season)
  const width = STEP * colors.length * (colors.length % 2 === 0 ? 1 : 2)
  const items = Array.from({ length: width / STEP }, (_, i) => ({ x: i * STEP + STEP / 2, color: colors[i % colors.length] }))
  const wire = `M0 1 Q${width / 4} ${DIP * 2} ${width / 2} 1 Q${(width * 3) / 4} ${DIP * 2} ${width} 1`
  /** Altura del cordón en x: dos curvas iguales por cada tramo. */
  const wireY = (x: number) => {
    const t = (x % (width / 2)) / (width / 2)
    return 1 + 4 * t * (1 - t) * (DIP - 0.5)
  }

  return (
    <svg aria-hidden className={cn("pointer-events-none block h-5 w-full opacity-90", className)}>
      <defs>
        <pattern id={id} width={width} height="28" patternUnits="userSpaceOnUse" patternTransform="scale(0.7)">
          <path d={wire} fill="none" stroke="#6B7A55" strokeWidth="1.5" />
          {items.map(({ x, color }, i) => {
            const y = wireY(x)
            return season.christmas ? (
              <g key={x}>
                <rect x={x - 2} y={y} width="4" height="4" rx="1" fill="#6B7A55" />
                <ellipse cx={x} cy={y + 9} rx="4" ry="5.5" fill={color} className="season-light" style={{ animationDelay: `${(i % 2) * -1.2}s` }} />
              </g>
            ) : (
              <path key={x} d={`M${x - 9} ${y} H${x + 9} L${x} ${y + 16} Z`} fill={color} />
            )
          })}
        </pattern>
      </defs>
      <rect width="100%" height="28" fill={`url(#${id})`} />
    </svg>
  )
}

/** Gorrito para el logo: de Santa en Navidad; de fiesta en cumpleaños y Año Nuevo. */
export function SeasonHat() {
  const season = useSeason()
  if (season?.party) {
    return (
      <svg aria-hidden viewBox="0 0 40 44" className="pointer-events-none absolute -top-2 left-0 w-5 -rotate-[24deg]">
        <path d="M20 6 36 40Q20 46 4 40Z" fill="#5B83C9" />
        <path d="M14.5 18 27 21l3 6-19-3ZM8 32l26 4 2 4-3 1-27-4Z" fill="#F0CB62" />
        <circle cx="20" cy="6" r="5.5" fill="#D9546B" />
      </svg>
    )
  }
  if (!season?.christmas) return null
  return (
    <svg aria-hidden viewBox="0 0 48 36" className="pointer-events-none absolute -top-1 left-0 w-5 -rotate-[24deg]">
      <path d="M7 27C9 11 21 2 41 9c-4 2-3 6-1 18Z" fill="#CF3A3A" />
      <rect x="3" y="25" width="41" height="9" rx="4.5" fill="#fff" stroke="#D5DCE3" />
      <circle cx="42" cy="10" r="5" fill="#fff" stroke="#D5DCE3" />
    </svg>
  )
}

function Santa({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 84" className={className}>
      <path d="M12 40C10 62 24 80 40 82c16-2 30-20 28-42Z" fill="#fff" stroke="#D5DCE3" strokeWidth="1.5" />
      <path d="M19 38h42v8c0 12-9 19-21 19S19 58 19 46Z" fill="#F4C9A8" />
      <path d="M40 54c-5-5-15-4-20 1 6 1 8 7 20 5 12 2 14-4 20-5-5-5-15-6-20-1Z" fill="#fff" stroke="#D5DCE3" />
      <path d="M36 63q4 4 8 0" fill="none" stroke="#B4483F" strokeWidth="2" strokeLinecap="round" />
      <circle cx="40" cy="50" r="4" fill="#E08E78" />
      <circle cx="31" cy="44" r="2.5" fill="#3B2E2A" />
      <circle cx="49" cy="44" r="2.5" fill="#3B2E2A" />
      <circle cx="25" cy="51" r="3.5" fill="#EDA893" />
      <circle cx="55" cy="51" r="3.5" fill="#EDA893" />
      <path d="M14 34C16 12 34 0 66 12c-6 4-5 12-1 22Z" fill="#CF3A3A" />
      <rect x="9" y="30" width="62" height="11" rx="5.5" fill="#fff" stroke="#D5DCE3" />
      <circle cx="67" cy="13" r="7" fill="#fff" stroke="#D5DCE3" />
    </svg>
  )
}

const flowerPetals = [0, 72, 144, 216, 288]

/** Azul, blanco, rojo (doble), blanco y azul. */
const FLAG = [["#1F3F8F", 6, 4], ["#fff", 10, 4], ["#CE2B37", 14, 8], ["#fff", 22, 4], ["#1F3F8F", 26, 4]] as const

function Emblem({ season }: { season: Season }) {
  if (season.christmas) return <Santa className="season-sway size-11 shrink-0" />
  if (season.shape === "paper" && !season.flag) return null
  const [main, light] = season.colors
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="season-sway size-8 shrink-0">
      {season.shape === "heart" ? (
        <path d="M24 42C10 31 4 24 4 16a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 8-6 15-20 26Z" fill={main} />
      ) : season.shape === "paper" ? (
        <>
          <path d="M12 5v40" stroke="#7A5B45" strokeWidth="3" strokeLinecap="round" />
          {FLAG.map(([color, y, height]) => <rect key={y} x="13" y={y} width="32" height={height} fill={color} />)}
          <rect x="13" y="6" width="32" height="24" fill="none" stroke="#D5DCE3" />
        </>
      ) : (
        <>
          {flowerPetals.map((angle) => <ellipse key={angle} cx="24" cy="13" rx="8" ry="10" fill={angle % 144 ? main : light} transform={`rotate(${angle} 24 24)`} />)}
          <circle cx="24" cy="24" r="5" fill="#8A5A2B" />
        </>
      )}
    </svg>
  )
}

/** Saludo de la época para los clientes del catálogo. */
export function SeasonGreeting() {
  const season = useSeason()
  if (!season) return null
  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 px-5 py-1.5 text-[#5D4037]">
      <Emblem season={season} />
      <p className="text-base font-bold">{season.greeting}</p>
    </div>
  )
}
