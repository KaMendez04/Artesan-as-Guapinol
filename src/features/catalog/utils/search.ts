/** Para que "cafe" encuentre "Café". */
export const normalize = (text: string | null | undefined) =>
    (text ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
