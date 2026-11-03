import datos from '@/data/datos_prueba.json'
import { etiquetaCorta, etiquetaLarga } from './calendario'
import { EQUIPO_GRUPO } from './equipo'
import { diaCorto, NOMBRE_EMPRESA, nombreDia, type EmpresaId, type Eje, type Pieza } from './piezas'

export const A_DEFINIR = 'A definir'

export const NOMBRE_EJE: Record<Eje, string> = {
  contenidos: 'Contenidos',
  rrss: 'Redes sociales',
  prensa: 'Prensa',
  mailing: 'Mailing',
}

export const ESTADOS = ['Propuesto', 'A validar', 'Planificado', 'En producción', 'Publicado', 'Descartado'] as const

export const REDES_POR_EMPRESA: Record<EmpresaId, string[]> = {
  fyo: ['LinkedIn', 'Instagram', 'X', 'Facebook'],
  amauta: ['Instagram', 'LinkedIn'],
}

export const FORMATOS_REDES = ['Feed', 'Story', 'Feed + Story']

export const EJES_COM_REDES = ['Branding', 'Experiencia del cliente', 'Experiencia del colaborador']

export const EJES_COM_PRENSA: Record<EmpresaId, string[]> = {
  fyo: ['Branding', 'Conocedores de mercado'],
  amauta: ['Branding', 'Producto'],
}

export const TIPOS_PRENSA = [
  'Nota',
  'Banner',
  'Brand content',
  'Columna de opinión',
  'Columna técnica',
  'Entrevista',
  'Salida en streaming',
]

export const TIPOS_CONTENIDO_FYO = [
  'Infografía',
  'Informe',
  'Informe especial',
  'Manual de estrategias',
  'Campaña de comunicación',
]

export const TIPOS_MAILING = [
  'News de producto',
  'News externo',
  'Cultivando conocimientos',
  'Newsletter masivo',
  'Contenido destacado',
  'Comunicación de evento',
]

export const CATEGORIAS_AMAUTA = [
  'Campaña gruesa',
  'Cultivando conocimientos',
  'Cultura amauta',
  'Eventos regionales',
  'Fidelización audiencia',
  'Post eventos',
  'Prensa',
]

export const TIPOS_PIEZA_AMAUTA = ['Post', 'Carrousel', 'Reel', 'Story']

export const VERTICALES = ['Granos', 'Insumos', 'fyoFoods', 'fyoCapital', 'Transversal']

export const VALIDACIONES = ['Pendiente', 'Validado', 'Validado con cambios', 'No aprobado']

/** Miembros del equipo que pueden ser responsables de una pieza. */
export const EQUIPO = EQUIPO_GRUPO.map((p) => p.nombre)

export const MEDIOS_SUGERIDOS = [
  ...new Set(
    [...datos.piezas_reales, ...datos.piezas_ejemplo]
      .filter((p) => p.eje === 'prensa' && 'medio' in p && p.medio)
      .map((p) => (p as { medio: string }).medio),
  ),
].sort((a, b) => a.localeCompare(b, 'es'))

export const TEMATICAS = datos.catalogos.tematicas as { empresa: EmpresaId; nombre: string; orden: number }[]

export const EVENTOS = datos.catalogos.eventos as { id: string; nombre: string }[]

/* ─── Marcadores a completar ─── */

export const RE_MARCADOR = /(\[(?:Completar|DATO A CONFIRMAR|CITA A VALIDAR)[^\]]*\])/gi

export function contarMarcadores(texto?: string): number {
  return texto ? (texto.match(RE_MARCADOR) ?? []).length : 0
}

export function esVacio(v: unknown): boolean {
  if (v === undefined || v === null) return true
  if (typeof v === 'string') return v.trim() === '' || v.trim() === A_DEFINIR
  if (Array.isArray(v)) return v.length === 0
  return false
}

/* ─── Formatos ─── */

export function fechaLarga(fecha?: string): string | undefined {
  return fecha ? `${nombreDia(fecha)} ${diaCorto(fecha)}` : undefined
}

function capitalizar(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function mesLargo(mes?: string): string | undefined {
  return mes ? capitalizar(etiquetaLarga(mes)) : undefined
}

export function tituloFicha(p: Pieza): string {
  if (p.eje === 'contenidos') {
    if (p.empresa === 'fyo') return [[p.tipo, p.vertical].filter(Boolean).join(' '), mesLargo(p.mes)].join(' · ')
    return esVacio(p.tema) ? [p.tipo, mesLargo(p.mes)].join(' · ') : p.tema!
  }
  if (p.eje === 'mailing') return [p.tipo ?? 'Mailing', mesLargo(p.mes)].join(' · ')
  if (p.eje === 'prensa') return esVacio(p.tema) ? (p.medio ?? 'Salida de prensa') : p.tema!
  return esVacio(p.tema) ? 'Publicación sin título' : p.tema!
}

/** "Canje y relaciones de precio (la última vez que salió en feb 26: Granos (canjes))" */
function tematicasConHistoria(p: Pieza, lista: Pieza[]): string | undefined {
  if (esVacio(p.tematicas)) return undefined
  return p
    .tematicas!.map((t) => {
      const anterior = lista
        .filter(
          (o) =>
            o.id !== p.id &&
            o.empresa === p.empresa &&
            o.eje === 'contenidos' &&
            o.mes < p.mes &&
            (o.tematicas ?? []).includes(t) &&
            !['Descartado', 'Propuesto', 'A validar'].includes(o.estado),
        )
        .sort((a, b) => b.mes.localeCompare(a.mes))[0]
      if (!anterior) return `${t} (primera vez)`
      return `${t} (la última vez que salió en ${etiquetaCorta(anterior.mes)}: ${anterior.tema ?? anterior.tipo})`
    })
    .join(' · ')
}

export type Campo = { etiqueta: string; valor?: string; estado?: boolean }

export function camposFicha(p: Pieza, lista: Pieza[]): Campo[] {
  const base: Campo[] = [
    { etiqueta: 'Empresa', valor: NOMBRE_EMPRESA[p.empresa] },
    { etiqueta: 'Eje', valor: NOMBRE_EJE[p.eje] },
  ]
  const cierre: Campo[] = [
    { etiqueta: 'Responsable', valor: p.responsable },
    { etiqueta: 'Estado', valor: p.estado, estado: true },
  ]

  if (p.eje === 'contenidos' && p.empresa === 'fyo') {
    return [
      ...base,
      { etiqueta: 'Tipo', valor: p.tipo },
      ...(p.tipo === 'Campaña de comunicación'
        ? [
            { etiqueta: 'Campaña', valor: p.campania_nombre },
            { etiqueta: 'Tipo de contenido', valor: p.campania_tipo },
          ]
        : []),
      { etiqueta: 'Vertical', valor: p.vertical && `${p.vertical}${p.vertical_sugerida ? ' (sugerida)' : ''}` },
      { etiqueta: 'Plan editorial', valor: p.plan_id },
      { etiqueta: 'Prioridad', valor: p.prioridad && capitalizar(p.prioridad) },
      { etiqueta: 'Validación', valor: p.validacion },
      { etiqueta: 'Valida', valor: p.validador },
      { etiqueta: 'Temática', valor: tematicasConHistoria(p, lista) },
      { etiqueta: 'Mes', valor: mesLargo(p.mes) },
      { etiqueta: 'Equipo', valor: p.equipo },
      { etiqueta: 'Descripción', valor: p.descripcion },
      { etiqueta: 'Observaciones', valor: p.observaciones },
      { etiqueta: 'Tema', valor: p.tema },
      ...cierre,
    ]
  }

  if (p.eje === 'contenidos') {
    return [
      ...base,
      { etiqueta: 'Tipo', valor: p.tipo },
      { etiqueta: 'Mes', valor: mesLargo(p.mes) },
      { etiqueta: 'Temáticas', valor: p.tematicas?.join(' · ') },
      { etiqueta: 'Especialista', valor: p.persona },
      { etiqueta: 'Temática', valor: p.tema },
      { etiqueta: 'Descripción', valor: p.descripcion },
      { etiqueta: 'Calendario', valor: p.tentativo ? 'Tentativo' : 'Confirmado' },
      ...cierre,
    ]
  }

  if (p.eje === 'rrss') {
    return [
      ...base,
      { etiqueta: 'Fecha de salida', valor: fechaLarga(p.fecha) },
      { etiqueta: 'Eje de comunicación', valor: p.eje_com },
      { etiqueta: 'Redes', valor: p.redes?.join(', ') },
      { etiqueta: 'Feed / story', valor: p.formato },
      ...(p.empresa === 'amauta'
        ? [
            { etiqueta: 'Categoría', valor: p.categoria },
            { etiqueta: 'Tipo de pieza', valor: p.tipo_pieza },
          ]
        : []),
      { etiqueta: 'Título de la temática', valor: p.tema },
      ...cierre,
    ]
  }

  if (p.eje === 'prensa') {
    return [
      ...base,
      { etiqueta: p.fecha_fin ? 'Desde' : 'Fecha', valor: fechaLarga(p.fecha) },
      ...(p.fecha_fin ? [{ etiqueta: 'Hasta', valor: fechaLarga(p.fecha_fin) }] : []),
      { etiqueta: 'Eje de comunicación', valor: p.eje_com },
      { etiqueta: 'Tipo de contenido', valor: p.formato },
      { etiqueta: 'Medio', valor: p.medio },
      { etiqueta: 'Tema / vocero', valor: p.tema },
      { etiqueta: 'Fecha', valor: p.tentativo ? 'Tentativa' : 'Confirmada' },
      ...cierre,
    ]
  }

  return [
    ...base,
    { etiqueta: 'Tipo', valor: p.tipo },
    { etiqueta: 'Mes', valor: mesLargo(p.mes) },
    { etiqueta: 'Tema', valor: p.tema },
    { etiqueta: 'Segmento', valor: p.segmento },
    { etiqueta: 'Fecha de envío', valor: fechaLarga(p.fecha_envio) },
    ...(p.tipo === 'Comunicación de evento' ? [{ etiqueta: 'Evento', valor: p.evento }] : []),
    { etiqueta: 'Contenido de origen', valor: p.origen },
    ...cierre,
  ]
}

/* ─── Copy ─── */

/** Pestañas de copy: cada red elegida + Story si el formato la incluye o ya hay texto. */
export function pestanasCopy(p: Pieza): string[] {
  const redes = (p.redes ?? []).filter((r) => r !== 'Story')
  const conStory = (p.formato ?? '').includes('Story') || Boolean(p.copy?.Story)
  const soloStory = p.formato === 'Story'
  const lista = soloStory ? [] : redes
  return conStory ? [...lista, 'Story'] : lista
}

/* ─── Brief para el proveedor ─── */

export function briefProveedor(p: Pieza): string {
  const d = p.diseno ?? {}
  const v = (x?: string) => (esVacio(x) ? A_DEFINIR : x!)
  const lineas = [
    `Brief de diseño · ${NOMBRE_EMPRESA[p.empresa]}`,
    '',
    `Fecha de salida: ${v(fechaLarga(p.fecha))}`,
    `Redes: ${v(p.redes?.join(', '))}`,
    `Formato: ${v(p.formato)}`,
    `Tema: ${v(p.tema)}`,
    `Pieza: ${v(d.pieza)}`,
    '',
    'Medidas:',
    ...(d.medidas?.length ? d.medidas.map((m) => `- ${m}`) : [`- ${A_DEFINIR}`]),
    '',
    'Qué muestra cada placa:',
    ...(d.placas?.length ? d.placas.map((pl, i) => `${i + 1}. ${pl}`) : [`1. ${A_DEFINIR}`]),
  ]
  if (!esVacio(d.notas)) lineas.push('', 'Notas:', d.notas!)
  return lineas.join('\n')
}

/* ─── Nueva pieza ─── */

export function piezaNueva(empresa: EmpresaId, eje: Eje, mes: string): Pieza {
  return {
    id: `nueva-${Date.now()}`,
    empresa,
    eje,
    mes,
    estado: 'Planificado',
    tentativo: eje === 'prensa' || (eje === 'contenidos' && empresa === 'amauta'),
    ...(eje === 'rrss' ? { redes: [], formato: 'Feed', copy: {}, diseno: { requiere: true } } : {}),
    ...(eje === 'contenidos' && empresa === 'fyo' ? { prioridad: 'principal', validacion: 'Pendiente' } : {}),
    ...(eje === 'contenidos' && empresa === 'amauta' ? { tipo: 'Cultivando conocimientos' } : {}),
  }
}

/** Saca strings vacíos y recalcula el mes a partir de la fecha. */
export function normalizarPieza(p: Pieza): Pieza {
  const limpio = Object.fromEntries(
    Object.entries(p).filter(([, v]) => !(typeof v === 'string' && v.trim() === '')),
  ) as Pieza
  const fechaBase = limpio.eje === 'mailing' ? undefined : limpio.fecha
  if (fechaBase) limpio.mes = fechaBase.slice(0, 7)
  if (limpio.copy) {
    limpio.copy = Object.fromEntries(Object.entries(limpio.copy).filter(([, v]) => v.trim() !== ''))
  }
  if (limpio.diseno) {
    limpio.diseno = {
      ...limpio.diseno,
      medidas: limpio.diseno.medidas?.filter((m) => m.trim() !== ''),
      placas: limpio.diseno.placas?.filter((m) => m.trim() !== ''),
    }
  }
  return limpio
}
