'use server'

import { headers } from 'next/headers'
import { armarAvisos, emailValido, type ConfigAvisos, type DatosAvisos, type Miembro, type TipoAviso } from '@/lib/avisos'
import { htmlAviso } from '@/lib/avisos-mail'
import { hoyArgentina } from '@/lib/avisos-datos'
import { enviarMail, graphConfigurado } from '@/lib/graph-mail'
import { exigirEditor } from '@/lib/sesion'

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
