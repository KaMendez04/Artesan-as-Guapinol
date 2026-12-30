/** Lo que sale donde todavía no hay foto: el logo suave, con un filtro del color del tema encima. */
export function BrandPlaceholder() {
    return (
        <span className="absolute inset-0 flex items-center justify-center bg-white p-[25%]">
            <img src="/logo-guapinol.webp" alt="" loading="lazy" className="w-full object-contain opacity-50" />
            <span className="absolute inset-0 bg-brand/8" />
        </span>
    )
}
