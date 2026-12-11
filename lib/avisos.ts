import { EQUIPO_GRUPO } from './equipo'
import { cuenta, NOMBRE_EMPRESA, type EmpresaId, type Pendiente, type Pieza } from './piezas'

export type Miembro = { nombre: string; email: string; activo: boolean }

export type TipoAviso = 'resumen' | 'vence-pieza' | 'vence-pendiente'

export type ConfigAvisos = {
  resumen: boolean
  vencePieza: boolean
  vencePendiente: boolean
  /** Días de anticipación para los avisos de vencimiento. */
  diasAntes: number
}

export const CONFIG_INICIAL: ConfigAvisos = { resumen: true, vencePieza: true, vencePendiente: true, diasAntes: 2 }

export const EQUIPO_INICIAL: Miembro[] = EQUIPO_GRUPO.map((p) => ({ nombre: p.nombre, email: p.email, activo: true }))

export const TIPOS_AVISO: { id: TipoAviso; label: string; cuando: string }[] = [
  { id: 'resumen', label: 'Resumen del lunes', cuando: 'Lunes 8:00 · lo que sale en la semana' },
  { id: 'vence-pieza', label: 'Vencimiento de pieza', cuando: 'Todos los días 8:00 · piezas por salir sin publicar' },
  { id: 'vence-pendiente', label: 'Vencimiento de pendiente', cuando: 'Todos los días 8:00 · pendientes por vencer' },
]

export const DOMINIOS_PERMITIDOS = ['fyo.com', 'amauta.ag']

export function emailValido(email: string): boolean {
  const e = email.trim().toLowerCase()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && DOMINIOS_PERMITIDOS.some((d) => e.endsWith(`@${d}`))
}

/* ─── Quién es responsable ─── */

function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/** Busca los nombres del equipo dentro del texto libre ("Bruno, Martina", "Martina / Análisis"). */
export function responsablesDe(texto: string | undefined, equipo: Miembro[]): Miembro[] {
  if (!texto) return []
  const palabras = new Set(normalizar(texto).split(/[^a-z0-9]+/).filter(Boolean))
  return equipo.filter((m) => palabras.has(normalizar(m.nombre)))
}

/* ─── Fechas (AAAA-MM-DD, sin zona horaria) ─── */

function aFecha(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d))
}

function aIso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function sumarDias(iso: string, dias: number): string {
  const d = aFecha(iso)
  d.setUTCDate(d.getUTCDate() + dias)
  return aIso(d)
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86_400_000)
}

/** Lunes y domingo de la semana que contiene `hoy`. */
export function semanaDe(hoy: string): { lunes: string; domingo: string } {
  const dow = (aFecha(hoy).getUTCDay() + 6) % 7
  const lunes = sumarDias(hoy, -dow)
  return { lunes, domingo: sumarDias(lunes, 6) }
}

/* ─── Armado de avisos ─── */

export type ItemAviso = {
  titulo: string
  detalle: string
  fecha?: string
  empresa?: EmpresaId
  /** Días que faltan; negativo = vencido. */
  faltan?: number
  /** Texto largo opcional (descripción o copy de la pieza). */
  extra?: string
}

export type Aviso = {
  tipo: TipoAviso | 'pieza'
  para: Miembro
  asunto: string
  intro: string
  items: ItemAviso[]
  /** Mensaje escrito por el editor que manda el aviso. */
  nota?: string
  /** Nombre de quien manda el aviso a mano. */
  de?: string
}

export const LARGO_MAX_NOTA = 800
export const MAX_DESTINATARIOS = 15

export type DatosAvisos = { piezas: Pieza[]; pendientes: Pendiente[] }

const EJE_NOMBRE: Record<Pieza['eje'], string> = {
  contenidos: 'Contenido',
  rrss: 'Redes',
  prensa: 'Prensa',
  mailing: 'Mailing',
}

const CERRADAS = new Set(['Publicado', 'Descartado'])

export function tituloPieza(p: Pieza): string {
  return p.tema || p.campania_nombre || p.tipo || p.tipo_pieza || 'Pieza sin título'
}

export function detallePieza(p: Pieza): string {
  const canal = p.eje === 'prensa' ? p.medio : (p.redes ?? []).join(', ')
  return [EJE_NOMBRE[p.eje], NOMBRE_EMPRESA[p.empresa], canal, p.estado].filter(Boolean).join(' · ')
}

export function fechaDe(p: Pieza): string | undefined {
  return p.fecha ?? p.fecha_envio
}

/** Piezas que se pueden avisar a mano: primero las de hoy en adelante (más cercanas arriba), después las pasadas. */
export function piezasAvisables(piezas: Pieza[], hoy: string): Pieza[] {
  const reales = piezas.filter((p) => cuenta(p) && !p.es_ejemplo)
  const proximas = reales
    .filter((p) => (fechaDe(p) ?? '9999') >= hoy)
    .sort((a, b) => (fechaDe(a) ?? '9999').localeCompare(fechaDe(b) ?? '9999'))
  const pasadas = reales
    .filter((p) => (fechaDe(p) ?? '9999') < hoy)
    .sort((a, b) => (fechaDe(b) ?? '').localeCompare(fechaDe(a) ?? ''))
  return [...proximas, ...pasadas]
}

/** Aviso armado a mano por un editor sobre una pieza puntual. */
export function armarAvisoPieza(pieza: Pieza, para: Miembro, hoy: string, nota?: string, de?: string): Aviso {
  const fecha = fechaDe(pieza)
  const abierta = !CERRADAS.has(pieza.estado)
  const copy = pieza.copy ? Object.values(pieza.copy).find((c) => c?.trim()) : undefined
  const extra = (pieza.descripcion || copy || '').trim().slice(0, 400) || undefined
  const titulo = tituloPieza(pieza)
  return {
    tipo: 'pieza',
    para,
    asunto: `Aviso sobre una pieza: ${titulo}`,
    intro: de
      ? `${de} te comparte esta pieza del calendario.`
      : 'Te comparten esta pieza del calendario.',
    items: [
      {
        titulo,
        detalle: detallePieza(pieza),
        fecha,
        empresa: pieza.empresa,
        faltan: fecha && abierta ? diasEntre(hoy, fecha) : undefined,
        extra,
      },
    ],
    nota: nota?.trim().slice(0, LARGO_MAX_NOTA) || undefined,
    de,
  }
}

function porFecha(a: ItemAviso, b: ItemAviso) {
  return (a.fecha ?? '9999').localeCompare(b.fecha ?? '9999')
}

export function armarAvisos(
  datos: DatosAvisos,
  equipo: Miembro[],
  config: ConfigAvisos,
  hoy: string,
  tipos: TipoAviso[],
): Aviso[] {
  const { lunes, domingo } = semanaDe(hoy)
  const limite = sumarDias(hoy, config.diasAntes)
  const piezas = datos.piezas.filter((p) => cuenta(p) && !p.es_ejemplo)
  const avisos: Aviso[] = []

  for (const m of equipo) {
    if (!m.activo) continue
    const mias = piezas.filter((p) => responsablesDe(p.responsable, equipo).includes(m))
    const misPendientes = datos.pendientes.filter(
      (p) => p.estado !== 'Hecho' && responsablesDe(p.responsable, equipo).includes(m),
    )

    if (tipos.includes('resumen') && config.resumen) {
      const items: ItemAviso[] = [
        ...mias
          .filter((p) => {
            const f = fechaDe(p)
            return f && f >= lunes && f <= domingo
          })
          .map((p) => ({ titulo: tituloPieza(p), detalle: detallePieza(p), fecha: fechaDe(p), empresa: p.empresa })),
        ...misPendientes
          .filter((p) => p.vence && p.vence <= domingo)
          .map((p) => ({
            titulo: p.tarea,
            detalle: `Pendiente · ${p.area} · ${p.estado}`,
            fecha: p.vence,
            faltan: diasEntre(hoy, p.vence!),
          })),
      ].sort(porFecha)
      if (items.length)
        avisos.push({
          tipo: 'resumen',
          para: m,
          asunto: `Tu semana: ${items.length === 1 ? '1 pieza o tarea' : `${items.length} piezas y tareas`}`,
          intro: `Esto es lo que tenés a cargo entre el ${corta(lunes)} y el ${corta(domingo)}.`,
          items,
        })
    }

    if (tipos.includes('vence-pieza') && config.vencePieza) {
      const items = mias
        .filter((p) => {
          const f = fechaDe(p)
          return f && f <= limite && !CERRADAS.has(p.estado) && diasEntre(hoy, f) >= -7
        })
        .map((p) => ({
          titulo: tituloPieza(p),
          detalle: detallePieza(p),
          fecha: fechaDe(p),
          empresa: p.empresa,
          faltan: diasEntre(hoy, fechaDe(p)!),
        }))
        .sort(porFecha)
      if (items.length)
        avisos.push({
          tipo: 'vence-pieza',
          para: m,
          asunto: items.some((i) => i.faltan! < 0) ? 'Tenés piezas vencidas sin publicar' : 'Piezas por salir',
          intro: 'Estas piezas tienen fecha cerca y todavía no figuran como publicadas.',
          items,
        })
    }

    if (tipos.includes('vence-pendiente') && config.vencePendiente) {
      const items = misPendientes
        .filter((p) => p.vence && p.vence <= limite)
        .map((p) => ({
          titulo: p.tarea,
          detalle: `${p.area} · ${p.estado}`,
          fecha: p.vence,
          faltan: diasEntre(hoy, p.vence!),
        }))
        .sort(porFecha)
      if (items.length)
        avisos.push({
          tipo: 'vence-pendiente',
          para: m,
          asunto: items.some((i) => i.faltan! < 0) ? 'Tenés pendientes vencidos' : 'Pendientes por vencer',
          intro: 'Estos pendientes del equipo están a tu nombre y vencen pronto.',
          items,
        })
    }
  }
  return avisos
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

export function corta(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${d}/${m}`
}

export function conDia(iso: string): string {
  return `${DIAS[aFecha(iso).getUTCDay()]} ${corta(iso)}`
}

export function textoFaltan(faltan: number): string {
  if (faltan < 0) return faltan === -1 ? 'venció ayer' : `venció hace ${-faltan} días`
  if (faltan === 0) return 'vence hoy'
  if (faltan === 1) return 'vence mañana'
  return `vence en ${faltan} días`
}
