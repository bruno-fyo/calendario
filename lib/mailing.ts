import datos from '@/data/datos_prueba.json'
import { etiquetaCorta } from './calendario'
import { piezaNueva, fechaLarga } from './ficha'
import { cuenta, NOMBRE_EMPRESA, type EmpresaId, type Pieza } from './piezas'

export type Evento = {
  id: string
  nombre: string
  empresa: EmpresaId | null
  mes: string | null
  cuando: string
  responsable: string
  piezas: string
  segmento: string
}

export const EVENTOS_INICIALES = datos.catalogos.eventos as Evento[]

export const SEGMENTO_EVENTO = 'Clientes potenciales · por perfil y potencial'

/** Tipos que cada empresa manda todos los meses (siempre tienen fila en el plan). */
export const TIPOS_FIJOS: Record<EmpresaId, string[]> = {
  fyo: ['News externo', 'Mail a clientes'],
  amauta: ['News externo', 'News de producto', 'Cultivando conocimientos'],
}

/** Tipos con una cantidad fija de envíos en el ejercicio (no mensuales). */
export const ENVIOS_POR_EJERCICIO: Partial<Record<EmpresaId, Record<string, number>>> = {
  fyo: { 'News externo': 4 },
}

/** Filas que aparecen solo cuando hay al menos un envío de ese tipo. */
export const TIPOS_OCASIONALES = ['Newsletter masivo', 'Contenido destacado', 'Comunicación de evento']

export function mailsDe(lista: Pieza[], empresa: EmpresaId): Pieza[] {
  return lista.filter((p) => p.eje === 'mailing' && p.empresa === empresa && cuenta(p))
}

export function filasDelPlan(lista: Pieza[], empresa: EmpresaId): string[] {
  const mails = mailsDe(lista, empresa)
  return [...TIPOS_FIJOS[empresa], ...TIPOS_OCASIONALES.filter((t) => mails.some((p) => p.tipo === t))]
}

export function eventosDe(eventos: Evento[], empresas: EmpresaId[]): Evento[] {
  return eventos.filter((e) => e.empresa === null || empresas.includes(e.empresa))
}

/** El mail de comunicación de un evento, si ya se calendarizó. */
export function mailDelEvento(lista: Pieza[], evento: Evento): Pieza | undefined {
  return lista.find(
    (p) => p.eje === 'mailing' && cuenta(p) && p.tipo === 'Comunicación de evento' && p.evento === evento.nombre,
  )
}

export function textoCalendarizado(p: Pieza): string {
  return `${etiquetaCorta(p.mes)} · ${NOMBRE_EMPRESA[p.empresa]}`
}

export function mailParaEvento(evento: Evento, empresaPorDefecto: EmpresaId, mes: string): Pieza {
  return {
    ...piezaNueva(evento.empresa ?? empresaPorDefecto, 'mailing', evento.mes ?? mes),
    tipo: 'Comunicación de evento',
    tema: `Participación en ${evento.nombre}`,
    evento: evento.nombre,
    segmento: evento.segmento,
  }
}

/** Posteos de LinkedIn del mes (sin las stories) que pueden pasar a un mail. */
export function posteosLinkedIn(lista: Pieza[], mes: string, empresas: EmpresaId[]): Pieza[] {
  return lista
    .filter(
      (p) =>
        p.eje === 'rrss' &&
        p.mes === mes &&
        empresas.includes(p.empresa) &&
        cuenta(p) &&
        (p.redes ?? []).includes('LinkedIn') &&
        p.formato !== 'Story',
    )
    .sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? '') || (a.empresa === 'fyo' ? -1 : 1))
}

export function mailDelPosteo(lista: Pieza[], posteo: Pieza): Pieza | undefined {
  return lista.find((p) => p.eje === 'mailing' && cuenta(p) && p.origen_id === posteo.id)
}

export function mailDesdePosteo(posteo: Pieza): Pieza {
  const fecha = fechaLarga(posteo.fecha)
  return {
    ...piezaNueva(posteo.empresa, 'mailing', posteo.mes),
    tipo: 'Contenido destacado',
    tema: posteo.tema,
    origen: ['Posteo de LinkedIn', fecha, posteo.tema].filter(Boolean).join(' · '),
    origen_id: posteo.id,
  }
}
