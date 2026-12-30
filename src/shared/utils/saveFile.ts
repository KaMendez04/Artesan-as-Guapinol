import { Capacitor } from "@capacitor/core"
import { Directory, Filesystem } from "@capacitor/filesystem"
import { Share } from "@capacitor/share"

/**
 * En el teléfono lo guarda en Documentos y abre el menú para verlo o mandarlo.
 * Devuelve si quedó guardado en el teléfono (algunos Android viejos no dejan: ahí solo se comparte).
 */
export async function saveFileOnPhone(name: string, base64: string) {
  let saved = true
  const write = (directory: Directory) => Filesystem.writeFile({ path: name, data: base64, directory })
  const { uri } = await write(Directory.Documents).catch(() => {
    saved = false
    return write(Directory.Cache)
  })
  await Share.share({ title: name, files: [uri], dialogTitle: "Abrir o mandar" }).catch((error: unknown) => {
    // Cerrar el menú sin elegir nada no es un error
    if (!saved && !/cancel/i.test(String((error as Error)?.message))) throw error
  })
  return saved
}

export const isPhoneApp = () => Capacitor.isNativePlatform()
