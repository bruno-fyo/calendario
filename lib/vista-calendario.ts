'use client'

import { useSyncExternalStore } from 'react'

export type VistaCalendario = 'habiles' | 'completa'

const CLAVE = 'calendario:vista'
const POR_DEFECTO: VistaCalendario = 'habiles'
const oyentes = new Set<() => void>()

function leer(): VistaCalendario {
  try {
    const v = localStorage.getItem(CLAVE)
    return v === 'completa' || v === 'habiles' ? v : POR_DEFECTO
  } catch {
    return POR_DEFECTO
  }
}

function suscribir(cb: () => void) {
  oyentes.add(cb)
  return () => oyentes.delete(cb)
}

export function setVistaCalendario(v: VistaCalendario) {
  try {
    localStorage.setItem(CLAVE, v)
  } catch {}
  oyentes.forEach((cb) => cb())
}

/** Preferencia compartida entre todos los calendarios (Resumen, Redes, Prensa). */
export function useVistaCalendario(): VistaCalendario {
  return useSyncExternalStore(suscribir, leer, () => POR_DEFECTO)
}
