interface CropArea {
    x: number
    y: number
    width: number
    height: number
}

/** Suficiente para verse nítida en cualquier teléfono sin pesar de más. */
const MAX_SIDE = 1600

function loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = url
    })
}

/** Guarda exactamente lo que se ve dentro del cuadro del recorte. `crop` viene en píxeles de la foto ya girada. */
export async function getCroppedImg(imageSrc: string, crop: CropArea, rotation = 0): Promise<Blob | null> {
    const image = await loadImage(imageSrc)
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return null

    const scale = Math.min(1, MAX_SIDE / Math.max(crop.width, crop.height))
    canvas.width = Math.round(crop.width * scale)
    canvas.height = Math.round(crop.height * scale)

    // El JPG no tiene transparencia: sin esto, el fondo transparente queda negro.
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = "high"

    const angle = (rotation * Math.PI) / 180
    const cos = Math.abs(Math.cos(angle))
    const sin = Math.abs(Math.sin(angle))
    const rotatedWidth = image.width * cos + image.height * sin
    const rotatedHeight = image.width * sin + image.height * cos

    ctx.scale(canvas.width / crop.width, canvas.height / crop.height)
    ctx.translate(rotatedWidth / 2 - crop.x, rotatedHeight / 2 - crop.y)
    ctx.rotate(angle)
    ctx.drawImage(image, -image.width / 2, -image.height / 2)

    return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92))
}
