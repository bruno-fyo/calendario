import type { ConfigAvisos, Miembro } from './avisos'
import type { TemaAlternativo } from './contenidos'
import type { Evento } from './mailing'
import type { Pendiente, Pieza } from './piezas'

/** Todo lo que se edita en la app y se guarda junto. */
export type EstadoCalendario = {
  piezas: Pieza[]
  pendientes: Pendiente[]
  temasAlternativos: TemaAlternativo[]
  eventos: Evento[]
  equipo: Miembro[]
  config: ConfigAvisos
}

export type EstadoInicial = {
  estado: EstadoCalendario
  version: number
  /** false si la base no está configurada: los cambios quedan solo en pantalla. */
  persistente: boolean
  error?: string
}

export type ResultadoGuardado =
  | { ok: true; version: number }
  | { ok: false; motivo: 'conflicto' | 'error'; mensaje: string }
