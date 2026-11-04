import 'server-only'
import { CONFIG_INICIAL, EQUIPO_INICIAL } from './avisos'
import { TEMAS_ALTERNATIVOS_INICIALES } from './contenidos'
import { EVENTOS_INICIALES } from './mailing'
import { PENDIENTES_INICIALES, PIEZAS } from './piezas'
import type { EstadoCalendario, EstadoInicial, ResultadoGuardado } from './estado-tipos'

const TABLA = 'calendario_estado'
const ID = 'principal'

export function estadoDePrueba(): EstadoCalendario {
  return {
    piezas: PIEZAS,
    pendientes: PENDIENTES_INICIALES,
    temasAlternativos: TEMAS_ALTERNATIVOS_INICIALES,
    eventos: EVENTOS_INICIALES,
    equipo: EQUIPO_INICIAL,
    config: CONFIG_INICIAL,
  }
}

function credenciales() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '')
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  return url && clave ? { url, clave } : null
}

export function baseConfigurada(): boolean {
  return credenciales() !== null
}

async function pedir(ruta: string, init: RequestInit = {}) {
  const c = credenciales()!
  const res = await fetch(`${c.url}/rest/v1/${ruta}`, {
    ...init,
    cache: 'no-store',
    headers: {
      apikey: c.clave,
      // Las claves nuevas (sb_secret_...) no son JWT y Supabase las rechaza en Authorization.
      ...(c.clave.startsWith('eyJ') ? { Authorization: `Bearer ${c.clave}` } : {}),
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return (await res.json()) as { datos: EstadoCalendario | null; version: number }[]
}

/** Si la fila todavía no tiene datos, arranca con los datos de prueba (y se guardan con el primer cambio). */
export async function leerEstado(): Promise<EstadoInicial> {
  if (!baseConfigurada()) return { estado: estadoDePrueba(), version: 0, persistente: false }
  try {
    const filas = await pedir(`${TABLA}?id=eq.${ID}&select=datos,version`)
    const fila = filas[0]
    if (!fila) {
      return {
        estado: estadoDePrueba(),
        version: 0,
        persistente: false,
        error: 'Falta crear la tabla calendario_estado (script scripts/001_calendario_estado.sql).',
      }
    }
    return { estado: { ...estadoDePrueba(), ...(fila.datos ?? {}) }, version: fila.version, persistente: true }
  } catch (e) {
    console.error('[calendario] No se pudo leer la base:', e)
    return { estado: estadoDePrueba(), version: 0, persistente: false, error: 'No se pudo leer la base de datos.' }
  }
}

/** Guarda solo si nadie guardó desde que se leyó (versionBase); si no, avisa conflicto. */
export async function escribirEstado(
  estado: EstadoCalendario,
  versionBase: number,
  autor: string,
): Promise<ResultadoGuardado> {
  if (!baseConfigurada()) return { ok: false, motivo: 'error', mensaje: 'La base no está configurada' }
  try {
    const filas = await pedir(`${TABLA}?id=eq.${ID}&version=eq.${versionBase}`, {
      method: 'PATCH',
      body: JSON.stringify({
        datos: estado,
        version: versionBase + 1,
        actualizado_por: autor,
        actualizado_at: new Date().toISOString(),
      }),
    })
    if (!filas.length) {
      return { ok: false, motivo: 'conflicto', mensaje: 'Otra persona guardó cambios mientras editabas' }
    }
    return { ok: true, version: filas[0].version }
  } catch (e) {
    console.error('[calendario] No se pudo guardar:', e)
    return { ok: false, motivo: 'error', mensaje: 'No se pudo guardar en la base' }
  }
}
