import 'server-only'
import type { ConfigAvisos, DatosAvisos, Miembro } from './avisos'
import { leerEstado } from './estado'

/** Lo que lee el envío automático: lo guardado en la base (o los datos de prueba si no hay base). */
export async function leerDatosAvisos(): Promise<{ datos: DatosAvisos; equipo: Miembro[]; config: ConfigAvisos }> {
  const { estado } = await leerEstado()
  return {
    datos: { piezas: estado.piezas, pendientes: estado.pendientes },
    equipo: estado.equipo,
    config: estado.config,
  }
}

/** Fecha de hoy en Argentina, AAAA-MM-DD. */
export function hoyArgentina(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
}
