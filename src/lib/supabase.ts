import { createClient, type SupportedStorage, type User } from '@supabase/supabase-js'
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables missing")
}

const isNative = Capacitor.isNativePlatform()

// 🔵 Storage para mobile (APK)
const capacitorStorage: SupportedStorage = {
  getItem: async (key: string) => {
    const { value } = await Preferences.get({ key })
    return value
  },
  setItem: async (key: string, value: string) => {
    await Preferences.set({ key, value })
  },
  removeItem: async (key: string) => {
    await Preferences.remove({ key })
  },
}

// 🟢 Storage para web (persistente si rememberMe está activo)
const localStorageAdapter: SupportedStorage = {
  getItem: async (key: string) => localStorage.getItem(key),
  setItem: async (key: string, value: string) => {
    localStorage.setItem(key, value)
  },
  removeItem: async (key: string) => {
    localStorage.removeItem(key)
  },
}

const storage = isNative ? capacitorStorage : localStorageAdapter
const storageKey = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`

/** El enlace del correo "Olvidé mi contraseña" trae esto en la dirección. */
export const openedFromRecoveryLink = window.location.hash.includes("type=recovery")

/**
 * ¿Hay una sesión guardada en este dispositivo?
 * No usa internet a propósito: sin señal, la app debe seguir abriendo.
 */
export async function hasStoredSession(): Promise<boolean> {
  return Boolean(await storage.getItem(storageKey))
}

/** La cuenta que está usando la app, aunque no haya internet y la sesión esté por renovarse. */
export async function getStoredUser(): Promise<User | null> {
  const saved = await storage.getItem(storageKey)
  return saved ? ((JSON.parse(saved) as { user?: User }).user ?? null) : null
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage,
    storageKey,
  },
})