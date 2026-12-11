'use server'

import { headers } from 'next/headers'
import {
  armarAvisoPieza,
  armarAvisos,
  emailValido,
  LARGO_MAX_NOTA,
  MAX_DESTINATARIOS,
  type ConfigAvisos,
  type DatosAvisos,
  type Miembro,
  type TipoAviso,
} from '@/lib/avisos'
import { htmlAviso } from '@/lib/avisos-mail'
import { hoyArgentina } from '@/lib/avisos-datos'
import { enviarMail, graphConfigurado } from '@/lib/graph-mail'
import type { Pieza } from '@/lib/piezas'
import { exigirEditor, usuarioActual } from '@/lib/sesion'

export type ResultadoAvisos = {
  enviados: number
  simulado: boolean
  errores: string[]
}

const ultimoEnvio = new Map<string, number>()

/**
 * Envía ahora los avisos de un tipo con los datos que hay en pantalla.
 * Solo a direcciones de fyo o Amauta y con un mínimo de 30 s entre envíos por persona.
 */
export async function enviarAvisosAhora(input: {
  datos: DatosAvisos
  equipo: Miembro[]
  config: ConfigAvisos
  tipo: TipoAviso
  soloPara?: string
}): Promise<ResultadoAvisos> {
  await exigirEditor()
  const h = await headers()
  const origen = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`
  const equipo = input.equipo.filter((m) => emailValido(m.email) && (!input.soloPara || m.nombre === input.soloPara))
  const avisos = armarAvisos(input.datos, equipo, input.config, hoyArgentina(), [input.tipo])

  const errores: string[] = []
  let enviados = 0
  for (const a of avisos) {
    const clave = `${a.para.email}:${a.tipo}`
    if (Date.now() - (ultimoEnvio.get(clave) ?? 0) < 30_000) {
      errores.push(`${a.para.nombre}: esperá unos segundos antes de reenviar`)
      continue
    }
    const r = await enviarMail({ para: a.para.email, asunto: a.asunto, html: htmlAviso(a, origen) })
    if (r.ok) {
      ultimoEnvio.set(clave, Date.now())
      enviados++
    } else errores.push(`${a.para.nombre}: ${r.error}`)
  }
  return { enviados, simulado: !graphConfigurado(), errores }
}

/** Manda a mano el aviso de una pieza puntual a las personas que elija el editor. */
export async function enviarAvisoPieza(input: {
  pieza: Pieza
  para: Miembro[]
  nota?: string
}): Promise<ResultadoAvisos> {
  await exigirEditor()
  const { pieza } = input
  if (!pieza || typeof pieza.id !== 'string' || typeof pieza.estado !== 'string')
    return { enviados: 0, simulado: !graphConfigurado(), errores: ['La pieza no es válida'] }
  if (!Array.isArray(input.para) || input.para.length === 0)
    return { enviados: 0, simulado: !graphConfigurado(), errores: ['Elegí al menos una persona'] }
  if (input.para.length > MAX_DESTINATARIOS)
    return { enviados: 0, simulado: !graphConfigurado(), errores: [`Máximo ${MAX_DESTINATARIOS} personas por envío`] }
  const nota = typeof input.nota === 'string' ? input.nota.slice(0, LARGO_MAX_NOTA) : undefined

  const h = await headers()
  const origen = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`
  const yo = await usuarioActual()
  const hoy = hoyArgentina()

  const errores: string[] = []
  let enviados = 0
  const vistos = new Set<string>()
  for (const m of input.para) {
    const email = typeof m?.email === 'string' ? m.email.trim().toLowerCase() : ''
    const nombre = typeof m?.nombre === 'string' ? m.nombre.slice(0, 60) : email
    if (!emailValido(email)) {
      errores.push(`${nombre || 'Sin nombre'}: mail no válido`)
      continue
    }
    if (vistos.has(email)) continue
    vistos.add(email)
    const clave = `${email}:pieza:${pieza.id}`
    if (Date.now() - (ultimoEnvio.get(clave) ?? 0) < 30_000) {
      errores.push(`${nombre}: esperá unos segundos antes de reenviar`)
      continue
    }
    const aviso = armarAvisoPieza(pieza, { nombre, email, activo: true }, hoy, nota, yo?.nombre)
    const r = await enviarMail({ para: email, asunto: aviso.asunto, html: htmlAviso(aviso, origen) })
    if (r.ok) {
      ultimoEnvio.set(clave, Date.now())
      enviados++
    } else errores.push(`${nombre}: ${r.error}`)
  }
  return { enviados, simulado: !graphConfigurado(), errores }
}
