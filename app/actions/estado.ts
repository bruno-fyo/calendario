'use server'

import { escribirEstado } from '@/lib/estado'
import type { EstadoCalendario, ResultadoGuardado } from '@/lib/estado-tipos'
import { exigirEditor, usuarioActual } from '@/lib/sesion'

const MAXIMO_BYTES = 2_000_000
const LISTAS = ['piezas', 'pendientes', 'temasAlternativos', 'eventos', 'equipo'] as const

function esEstadoValido(e: unknown): e is EstadoCalendario {
  if (!e || typeof e !== 'object') return false
  const o = e as Record<string, unknown>
  return LISTAS.every((k) => Array.isArray(o[k])) && !!o.config && typeof o.config === 'object'
}

export async function guardarEstado(estado: EstadoCalendario, versionBase: number): Promise<ResultadoGuardado> {
  try {
    await exigirEditor()
  } catch {
    return { ok: false, motivo: 'error', mensaje: 'Solo los editores pueden guardar cambios' }
  }
  if (!esEstadoValido(estado) || !Number.isInteger(versionBase) || versionBase < 0) {
    return { ok: false, motivo: 'error', mensaje: 'Datos inválidos' }
  }
  if (JSON.stringify(estado).length > MAXIMO_BYTES) {
    return { ok: false, motivo: 'error', mensaje: 'Los datos son demasiado grandes' }
  }
  const usuario = await usuarioActual()
  return escribirEstado(estado, versionBase, usuario?.email ?? 'modo-prueba')
}
