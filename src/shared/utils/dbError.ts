/**
 * La base de datos todavía no tiene una columna o tabla que la app necesita
 * (falta ejecutar docs/sql/2026-12-30-mejoras.sql).
 */
export function needsDatabaseUpdate(error: unknown) {
  const code = (error as { code?: string } | null)?.code
  return code === "PGRST204" || code === "PGRST205" || code === "42703" || code === "42P01"
}

export function saveErrorDescription(error: unknown) {
  return needsDatabaseUpdate(error)
    ? "Falta actualizar la base de datos. Avisale a quien administra la app."
    : "Revisá el internet e intentá otra vez."
}
