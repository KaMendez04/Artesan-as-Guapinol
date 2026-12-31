/**
 * La base guarda la hora de las ventas en hora universal, pero la entrega sin decirlo ("2027-01-01T02:00:00").
 * Sin la Z, el teléfono la toma como hora de Costa Rica y una venta de la noche sale al día siguiente.
 */
export const asUtc = (value: string) => (/(Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value.replace(" ", "T")}Z`)
