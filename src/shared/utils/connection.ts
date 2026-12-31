const TIMEOUT_MS = 8000

class NoConnectionError extends Error {}

/** Con señal mala una petición puede quedarse pegada: a los 8 segundos se cancela. */
export async function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController()
  let timer = 0
  const limit = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => {
      controller.abort()
      reject(new NoConnectionError("Sin conexión"))
    }, TIMEOUT_MS)
  })
  try {
    return await Promise.race([run(controller.signal), limit])
  } finally {
    window.clearTimeout(timer)
  }
}

/** El teléfono puede decir "conectado" y no tener internet: ahí la petición falla con esto. */
export function isConnectionError(error: unknown) {
  if (error instanceof NoConnectionError) return true
  const { message = "", details = "" } = (error ?? {}) as { message?: string; details?: string }
  return /failed to fetch|networkerror|network request failed|load failed|abort/i.test(`${message} ${details}`)
}
