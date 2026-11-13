import datos from '@/data/datos_prueba.json'
import { mesesFiscales, type Empresa } from './calendario'

export type EmpresaId = 'fyo' | 'amauta'
export type Eje = 'contenidos' | 'rrss' | 'prensa' | 'mailing'

export type Resultados = { alcance?: number; interacciones?: number; clics?: number; notas?: string }

export type Diseno = {
  requiere?: boolean
  pieza?: string
  medidas?: string[]
  placas?: string[]
  notas?: string
  /** Cantidad de piezas diseñadas. */
  cantidad?: number
}

export type Pieza = {
  id: string
  empresa: EmpresaId
  eje: Eje
  mes: string
  estado: string
  fecha?: string
  fecha_fin?: string
  tema?: string
  tipo?: string
  eje_com?: string
  eje_original?: string
  redes?: string[]
  formato?: string
  medio?: string
  categoria?: string
  tipo_pieza?: string
  unidad?: string
  copy?: Record<string, string>
  diseno?: Diseno
  prioridad?: string
  activo?: boolean
  tentativo?: boolean
  es_ejemplo?: boolean
  propuesta?: boolean
  resultados?: Resultados
  vertical?: string
  vertical_sugerida?: boolean
  plan_id?: string
  equipo?: string
  tematicas?: string[]
  descripcion?: string
  observaciones?: string
  validacion?: string
  validador?: string
  persona?: string
  campania_nombre?: string
  campania_tipo?: string
  segmento?: string
  fecha_envio?: string
  evento?: string
  origen?: string
  /** Id de la pieza de la que sale este mail (p. ej. un posteo de LinkedIn). */
  origen_id?: string
  responsable?: string
}

export type EstadoPendiente = 'Pendiente' | 'En curso' | 'Hecho'
export type Pendiente = {
  id: string
  tarea: string
  responsable: string
  area: string
  estado: EstadoPendiente
  origen?: string
  nota?: string
  /** Fecha límite AAAA-MM-DD. */
  vence?: string
  empresa?: EmpresaPendiente
}

export type EmpresaPendiente = EmpresaId | 'ambas'
export const EMPRESAS_PENDIENTE: { id: EmpresaPendiente; label: string }[] = [
  { id: 'fyo', label: 'fyo' },
  { id: 'amauta', label: 'Amauta' },
  { id: 'ambas', label: 'fyo + Amauta' },
]

export const PIEZAS = [...datos.piezas_reales, ...datos.piezas_ejemplo] as unknown as Pieza[]
export const PENDIENTES_INICIALES = datos.catalogos.pendientes as Pendiente[]
export const FERIADOS = datos.catalogos.feriados as { fecha: string; nombre: string }[]

export const AREAS_PENDIENTES = ['Contenidos', 'Redes sociales', 'Prensa', 'Mailing', 'Herramienta'] as const

export const NOMBRE_EMPRESA: Record<EmpresaId, string> = { fyo: 'fyo', amauta: 'Amauta' }

export function empresasDe(e: Empresa): EmpresaId[] {
  return e === 'todas' ? ['fyo', 'amauta'] : [e]
}

/** Los opcionales no activados y los descartados no cuentan ni aparecen en el calendario. */
export function cuenta(p: Pieza): boolean {
  if (p.estado === 'Descartado') return false
  if (p.eje === 'contenidos' && p.prioridad === 'opcional' && !p.activo) return false
  return true
}

export function esBanner(p: Pieza): boolean {
  return p.eje === 'prensa' && (p.formato === 'Banner' || Boolean(p.fecha_fin))
}

export function piezasDelMes(lista: Pieza[], mes: string, empresas: EmpresaId[]): Pieza[] {
  return lista.filter((p) => p.mes === mes && empresas.includes(p.empresa) && cuenta(p))
}

/* ─── Abreviaturas para el calendario ─── */

const RED_CORTA: Record<string, string> = { LinkedIn: 'LI', Instagram: 'IG', X: 'X', Facebook: 'FB' }
const FORMATO_CORTO: Record<string, string> = { Feed: 'F', Story: 'S', 'Feed + Story': 'F|S' }

export function metaPieza(p: Pieza): string {
  if (p.eje === 'prensa') {
    return [p.medio, p.formato, p.tentativo ? 'tent.' : null].filter(Boolean).join(' · ')
  }
  const redes = (p.redes ?? []).map((r) => RED_CORTA[r] ?? r)
  const formato = p.formato ? (FORMATO_CORTO[p.formato] ?? p.formato) : null
  return [...redes, formato].filter(Boolean).join(' · ')
}

/* ─── Fechas ─── */

export const DIAS_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']

export function diaCorto(fecha: string): string {
  const [, m, d] = fecha.split('-').map(Number)
  return `${d}/${m}`
}

export function nombreDia(fecha: string): string {
  const [a, m, d] = fecha.split('-').map(Number)
  return DIAS_SEMANA[(new Date(Date.UTC(a, m - 1, d)).getUTCDay() + 6) % 7]
}

export type DiaAgenda = {
  fecha: string
  dia: number
  diaSemana: number
  feriado?: string
  piezas: Pieza[]
}

/** Días del mes con sus piezas de redes y prensa (sin banners) y feriados. */
export function agendaDelMes(
  lista: Pieza[],
  mes: string,
  empresas: EmpresaId[],
  filtro: (p: Pieza) => boolean = () => true,
): { offset: number; dias: DiaAgenda[] } {
  const [anio, m] = mes.split('-').map(Number)
  const cantidad = new Date(Date.UTC(anio, m, 0)).getUTCDate()
  const offset = (new Date(Date.UTC(anio, m - 1, 1)).getUTCDay() + 6) % 7

  const piezas = piezasDelMes(lista, mes, empresas)
    .filter((p) => (p.eje === 'rrss' || p.eje === 'prensa') && !esBanner(p) && p.fecha && filtro(p))
    .sort((a, b) => {
      if (a.eje !== b.eje) return a.eje === 'rrss' ? -1 : 1
      if (a.empresa !== b.empresa) return a.empresa === 'fyo' ? -1 : 1
      return 0
    })

  const dias: DiaAgenda[] = Array.from({ length: cantidad }, (_, i) => {
    const fecha = `${mes}-${String(i + 1).padStart(2, '0')}`
    return {
      fecha,
      dia: i + 1,
      diaSemana: (offset + i) % 7,
      feriado: FERIADOS.find((f) => f.fecha === fecha)?.nombre,
      piezas: piezas.filter((p) => p.fecha === fecha),
    }
  })

  return { offset, dias }
}

export function bannersDelMes(
  lista: Pieza[],
  mes: string,
  empresas: EmpresaId[],
  filtro: (p: Pieza) => boolean = () => true,
): Pieza[] {
  const inicio = `${mes}-01`
  const fin = `${mes}-31`
  return lista.filter(
    (p) =>
      esBanner(p) &&
      filtro(p) &&
      cuenta(p) &&
      empresas.includes(p.empresa) &&
      (p.fecha ?? '') <= fin &&
      (p.fecha_fin ?? p.fecha ?? '') >= inicio,
  )
}

/* ─── Indicadores ─── */

export const TIPOS_PIEZA = ['Carrusel', 'Placa', 'Video / reel', 'Solo story', 'Repost', 'Otro'] as const
export type TipoPieza = (typeof TIPOS_PIEZA)[number]

export function tipoPieza(p: Pieza): TipoPieza {
  const texto = (p.diseno?.pieza ?? '').toLowerCase()
  if (p.diseno?.requiere === false || texto.includes('repost') || texto.includes('no requiere')) return 'Repost'
  if (texto.includes('carrusel') || texto.includes('carrousel')) return 'Carrusel'
  if (texto.includes('reel') || texto.includes('video')) return 'Video / reel'
  if (p.formato === 'Story') return 'Solo story'
  if (/placa|flyer|pieza|gr[aá]fica/.test(texto)) return 'Placa'
  return 'Otro'
}

export const EJES_POR_EMPRESA: Record<EmpresaId, string[]> = {
  fyo: ['Branding', 'Experiencia del cliente', 'Experiencia del colaborador', 'Conocedores de mercado'],
  amauta: ['Branding', 'Experiencia del cliente', 'Experiencia del colaborador', 'Producto'],
}

export type IndicadorEje = { eje: string; redes: number; prensa: number; anio: number }

export type Indicadores = {
  empresa: EmpresaId
  totales: { redes: number; prensa: number; mails: number; contenidos: number }
  ejes: IndicadorEje[]
  tipos: { tipo: TipoPieza; cantidad: number }[]
  resultados: { tipo: TipoPieza; promedio: number; publicaciones: number }[]
}

export function indicadoresDe(lista: Pieza[], empresa: EmpresaId, mes: string): Indicadores {
  const delMes = piezasDelMes(lista, mes, [empresa])
  const redes = delMes.filter((p) => p.eje === 'rrss')
  const prensa = delMes.filter((p) => p.eje === 'prensa')

  const fiscales = new Set(mesesFiscales())
  const delAnio = lista.filter(
    (p) => p.empresa === empresa && cuenta(p) && fiscales.has(p.mes) && (p.eje === 'rrss' || p.eje === 'prensa'),
  )

  const ejes = EJES_POR_EMPRESA[empresa].map((eje) => ({
    eje,
    redes: redes.filter((p) => p.eje_com === eje).length,
    prensa: prensa.filter((p) => p.eje_com === eje).length,
    anio: delAnio.filter((p) => p.eje_com === eje).length,
  }))

  const tipos = TIPOS_PIEZA.map((tipo) => ({
    tipo,
    cantidad: redes.filter((p) => tipoPieza(p) === tipo).length,
  })).filter((t) => t.cantidad > 0)

  const conMetricas = delAnio.filter((p) => p.eje === 'rrss' && typeof p.resultados?.interacciones === 'number')
  const resultados = TIPOS_PIEZA.map((tipo) => {
    const grupo = conMetricas.filter((p) => tipoPieza(p) === tipo)
    const suma = grupo.reduce((s, p) => s + (p.resultados?.interacciones ?? 0), 0)
    return { tipo, publicaciones: grupo.length, promedio: grupo.length ? Math.round(suma / grupo.length) : 0 }
  }).filter((r) => r.publicaciones > 0)

  return {
    empresa,
    totales: {
      redes: redes.length,
      prensa: prensa.length,
      mails: delMes.filter((p) => p.eje === 'mailing').length,
      contenidos: delMes.filter((p) => p.eje === 'contenidos').length,
    },
    ejes,
    tipos,
    resultados,
  }
}

export function plural(n: number, singular: string, pluralTexto = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralTexto}`
}
