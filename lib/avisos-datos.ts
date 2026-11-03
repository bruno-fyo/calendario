import 'server-only'
import { CONFIG_INICIAL, EQUIPO_INICIAL, type ConfigAvisos, type DatosAvisos, type Miembro } from './avisos'
import { PENDIENTES_INICIALES, PIEZAS } from './piezas'

/**
 * Lo que lee el envío automático. Hoy sale de los datos de prueba y el equipo no tiene mails,
 * así que los crons no mandan nada. Cuando haya base, se reemplaza por las consultas.
 */
export async function leerDatosAvisos(): Promise<{ datos: DatosAvisos; equipo: Miembro[]; config: ConfigAvisos }> {
  return {
    datos: { piezas: PIEZAS, pendientes: PENDIENTES_INICIALES },
    equipo: EQUIPO_INICIAL,
    config: CONFIG_INICIAL,
  }
}

/** Fecha de hoy en Argentina, AAAA-MM-DD. */
export function hoyArgentina(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
}
