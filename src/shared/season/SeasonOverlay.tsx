import type { CSSProperties } from "react"
import type { PieceShape } from "./seasons"
import { useSeason } from "./useSeason"

/** Pocas y pequeñas: que se note la época sin distraer. */
const PIECES = 7

function Piece({ shape, color, index }: { shape: PieceShape; color: string; index: number }) {
  if (shape === "snow" && index % 3 === 0) {
    return (
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M12 6 9.5 3.8M12 6l2.5-2.2M12 18l-2.5 2.2M12 18l2.5 2.2" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
    )
  }
  if (shape === "snow") return <circle cx="12" cy="12" r="9" fill={color} />
  if (shape === "heart") return <path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13Z" fill={color} />
  if (shape === "petal") return <path d="M12 2c7 5 8 13 0 20C4 15 5 7 12 2Z" fill={color} />
  if (shape === "leaf") return <path d="M4 20C2 9 9 3 21 3c0 12-6 19-17 17Zm0 0 9-9" fill={color} stroke="#fff" strokeOpacity=".5" />
  return <rect x="7" y="2" width="10" height="20" rx="1.5" fill={color} />
}

/** Reparte las piezas siempre igual, sin que se vean en fila. */
function pieceStyle(i: number): CSSProperties {
  const duration = 18 + ((i * 7) % 10)
  return {
    left: `${(i * 37 + 4) % 100}%`,
    width: 7 + ((i * 5) % 6),
    animationDuration: `${duration}s`,
    animationDelay: `-${(i * 5.3) % duration}s`,
    "--season-drift": `${((i % 5) - 2) * 18}px`,
  } as CSSProperties
}

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30)

const BURSTS = [
  { left: "12%", top: "16%", width: 90, delay: 0 },
  { left: "62%", top: "10%", width: 120, delay: 1.7 },
  { left: "36%", top: "34%", width: 76, delay: 3.4 },
]

/** Fuegos artificiales que se abren y se apagan. */
function Fireworks({ colors }: { colors: string[] }) {
  return BURSTS.map(({ delay, ...style }, i) => (
    <svg key={delay} viewBox="0 0 100 100" className="season-burst" style={{ ...style, animationDelay: `${delay}s` }}>
      {RAYS.map((angle) => (
        <path key={angle} d="M50 34V10" stroke={colors[(i + angle / 30) % colors.length]} strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} 50 50)`} />
      ))}
    </svg>
  ))
}

/** Adorno de la época sobre toda la app. No estorba: los toques lo atraviesan. */
export function SeasonOverlay() {
  const season = useSeason()
  if (!season) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden">
      {season.fireworks && <Fireworks colors={season.colors} />}
      {Array.from({ length: PIECES }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="season-piece" style={pieceStyle(i)}>
          <Piece shape={season.shape} color={season.colors[i % season.colors.length]} index={i} />
        </svg>
      ))}
    </div>
  )
}
