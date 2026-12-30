import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useLocation } from "react-router-dom"
import { getBirthday, saveBirthday } from "./birthday.service"
import { birthdaySeason, getSeason, isBirthday } from "./seasons"

export const birthdayKey = ["birthday"] as const

export function useBirthday(enabled = true) {
  return useQuery({ queryKey: birthdayKey, queryFn: getBirthday, enabled, staleTime: 0, networkMode: "always" })
}

export function useSaveBirthday() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveBirthday,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: birthdayKey }),
  })
}

/** Lo que se celebra hoy. El cumpleaños solo sale en la app de esa persona, nunca en el catálogo de clientes. */
export function useSeason() {
  const inApp = useLocation().pathname.startsWith("/app")
  const { data } = useBirthday(inApp)
  if (inApp && data && isBirthday(data.day)) return birthdaySeason(data.name)
  return getSeason()
}
