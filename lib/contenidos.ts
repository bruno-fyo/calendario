import datos from '@/data/datos_prueba.json'
import { etiquetaCorta, mesesFiscales } from './calendario'
import { cuenta, type EmpresaId, type Pieza } from './piezas'

export const VERTICALES = ['Granos', 'Insumos', 'fyoFoods', 'fyoCapital'] as const
export const VERTICALES_LEYENDA = [...VERTICALES, 'Transversal'] as const

export const CLASE_VERTICAL: Record<string, string> = {
  Granos: 'bg-v-granos text-blanco',
  Insumos: 'bg-v-insumos text-noche',
  fyoFoods: 'bg-v-foods text-noche',
  fyoCapital: 'bg-v-capital text-blanco',
  Transversal: 'bg-v-transversal text-carbon',
}

export const PUNTO_VERTICAL: Record<string, string> = {
  Granos: 'bg-v-granos',
  Insumos: 'bg-v-insumos',
  fyoFoods: 'bg-v-foods',
  fyoCapital: 'bg-v-capital',
  Transversal: 'bg-v-transversal',
}

export const FILAS_FYO: { tipo: string; label: string }[] = [
  { tipo: 'Infografía', label: 'Infografías' },
  { tipo: 'Manual de estrategias', label: 'Manuales de estrategias' },
  { tipo: 'Informe', label: 'Informes fyoFoods' },
  { tipo: 'Informe especial', label: 'Informes especiales' },
  { tipo: 'Campaña de comunicación', label: 'Campañas de comunicación' },
]

export const CULTIVANDO = 'Cultivando conocimientos'
export const MESES_CULTIVANDO = 'octubre, diciembre, febrero, abril, junio y agosto'
export const MAXIMO_FYO = 2

export type Tematica = { empresa: EmpresaId; nombre: string; orden: number }
export type ItemBiblioteca = { id: string; tipo: string; titulo: string; tematicas: string[] }
export type TemaAlternativo = { id: string; empresa: EmpresaId; texto: string }

export const TEMATICAS = datos.catalogos.tematicas as Tematica[]
export const BIBLIOTECA_FYO = datos.catalogos.biblioteca_fyo as unknown as ItemBiblioteca[]
export const TEMAS_ALTERNATIVOS_INICIALES: TemaAlternativo[] = (
  datos.catalogos.temas_alternativos as { empresa: EmpresaId; texto: string; orden: number }[]
)
  .sort((a, b) => a.orden - b.orden)
  .map((t, i) => ({ id: `alt-${i}`, empresa: t.empresa, texto: t.texto }))

/* ─── Meses ─── */

export function mesesEntre(desde: string, hasta: string): number {
  const [a1, m1] = desde.split('-').map(Number)
  const [a2, m2] = hasta.split('-').map(Number)
  return (a2 - a1) * 12 + (m2 - m1)
}

export function haceCuanto(mes: string, referencia: string): string {
  const n = mesesEntre(mes, referencia)
  if (n <= 0) return 'este mes'
  return `hace ${n} ${n === 1 ? 'mes' : 'meses'}`
}

export function mesCapital(mes: string): string {
  const e = etiquetaCorta(mes)
  return e.charAt(0).toUpperCase() + e.slice(1)
}

/* ─── Reglas ─── */

/** Regla 4: ya salió si está publicada, o si su mes pasó y no está descartada, propuesta ni a validar. */
export function yaSalio(p: Pieza, mesHoy: string): boolean {
  if (p.estado === 'Publicado') return true
  if (['Descartado', 'Propuesto', 'A validar'].includes(p.estado)) return false
  return p.mes < mesHoy
}

export function esContenidoFyo(p: Pieza) {
  return p.empresa === 'fyo' && p.eje === 'contenidos'
}

/** Los contenidos que suman al "contenido del mes" (las campañas de difusión no entran). */
export function cuentaComoContenidoDelMes(p: Pieza) {
  return esContenidoFyo(p) && cuenta(p) && p.tipo !== 'Campaña de comunicación'
}

export function contenidosFyoDelMes(lista: Pieza[], mes: string): Pieza[] {
  return lista
    .filter((p) => p.mes === mes && cuentaComoContenidoDelMes(p))
    .sort((a, b) => (a.prioridad === 'opcional' ? 1 : 0) - (b.prioridad === 'opcional' ? 1 : 0))
}

export type EstadoMes = { tipo: 'falta' | 'ok' | 'sepasa'; cantidad: number; verticales: string[] }

export function estadoDelMes(lista: Pieza[], mes: string): EstadoMes {
  const piezas = contenidosFyoDelMes(lista, mes)
  const principales = piezas.filter((p) => p.prioridad !== 'opcional').length
  const verticales = [...new Set(piezas.map((p) => p.vertical).filter(Boolean) as string[])]
  if (piezas.length === 0) return { tipo: 'falta', cantidad: 0, verticales }
  if (piezas.length > MAXIMO_FYO || principales > 1) return { tipo: 'sepasa', cantidad: piezas.length, verticales }
  return { tipo: 'ok', cantidad: piezas.length, verticales }
}

/** Opcionales de fyo que no se descartaron: activados o en reserva. */
export function reservaFyo(lista: Pieza[]): Pieza[] {
  return lista
    .filter((p) => esContenidoFyo(p) && p.prioridad === 'opcional' && p.estado !== 'Descartado')
    .sort((a, b) => a.mes.localeCompare(b.mes))
}

/* ─── Rotación de verticales (regla 2) ─── */

export type FilaRotacion = { vertical: string; ultimo?: string }

export function rotacionVerticales(lista: Pieza[], mesVista: string, mesHoy: string): FilaRotacion[] {
  const salieron = lista.filter(
    (p) => esContenidoFyo(p) && cuenta(p) && p.mes <= mesVista && yaSalio(p, mesHoy),
  )
  return VERTICALES.map((vertical) => {
    const meses = salieron.filter((p) => p.vertical === vertical).map((p) => p.mes)
    return { vertical, ultimo: meses.sort().at(-1) }
  })
}

/** En un mes sin contenido, la vertical que hace más que no sale, contando sugerencias de meses vacíos previos. */
export function verticalSugerida(lista: Pieza[], mesVista: string): string {
  const ultimo: Record<string, string> = Object.fromEntries(VERTICALES.map((v) => [v, '0000-00']))
  const fyo = lista.filter((p) => esContenidoFyo(p) && cuenta(p))
  for (const p of fyo) {
    if (p.vertical && p.vertical in ultimo && p.mes < mesFiscalInicial() && p.mes > ultimo[p.vertical]) {
      ultimo[p.vertical] = p.mes
    }
  }
  let sugerida: string = VERTICALES[0]
  for (const mes of mesesFiscales()) {
    if (mes > mesVista) break
    const delMes = fyo.filter((p) => p.mes === mes && p.vertical && p.vertical in ultimo)
    if (delMes.length > 0) {
      for (const p of delMes) ultimo[p.vertical as string] = mes
      continue
    }
    sugerida = [...VERTICALES].sort((a, b) => ultimo[a].localeCompare(ultimo[b]))[0]
    ultimo[sugerida] = mes
  }
  return sugerida
}

function mesFiscalInicial() {
  return mesesFiscales()[0]
}

/* ─── Temáticas (tabla "última vez que salieron") ─── */

export type Alerta = 'Muy cerca de la anterior' | 'Para retomar' | 'Primera vez' | 'Sin publicar' | null

export type FilaTematica = {
  nombre: string
  ultima?: Pieza
  proxima?: Pieza
  biblioteca: string[]
  alerta: Alerta
}

export function tablaTematicas(lista: Pieza[], empresa: EmpresaId, mesVista: string, mesHoy: string): FilaTematica[] {
  const delEje = lista.filter((p) => p.empresa === empresa && p.eje === 'contenidos' && cuenta(p))
  return TEMATICAS.filter((t) => t.empresa === empresa)
    .sort((a, b) => a.orden - b.orden)
    .map(({ nombre }) => {
      const conTema = delEje.filter((p) => p.tematicas?.includes(nombre))
      const ultima = conTema
        .filter((p) => p.mes <= mesVista && yaSalio(p, mesHoy))
        .sort((a, b) => b.mes.localeCompare(a.mes))[0]
      const proxima = conTema
        .filter((p) => p.mes >= mesVista && !yaSalio(p, mesHoy) && (!ultima || p.mes > ultima.mes))
        .sort((a, b) => a.mes.localeCompare(b.mes))[0]

      let alerta: Alerta = null
      if (!ultima) alerta = proxima ? 'Primera vez' : 'Sin publicar'
      else if (proxima && mesesEntre(ultima.mes, proxima.mes) < 3) alerta = 'Muy cerca de la anterior'
      else if (!proxima && mesesEntre(ultima.mes, mesVista) >= 6) alerta = 'Para retomar'

      const biblioteca =
        empresa === 'fyo' ? BIBLIOTECA_FYO.filter((b) => b.tematicas.includes(nombre)).map((b) => b.titulo) : []
      return { nombre, ultima, proxima, biblioteca, alerta }
    })
}

export function bibliotecaPorTipo(): { tipo: string; items: ItemBiblioteca[] }[] {
  const tipos = [...new Set(BIBLIOTECA_FYO.map((b) => b.tipo))]
  return tipos.map((tipo) => ({ tipo, items: BIBLIOTECA_FYO.filter((b) => b.tipo === tipo) }))
}

export const PLURAL_TIPO: Record<string, string> = {
  'Manual de estrategias': 'Manuales de estrategias',
  Infografía: 'Infografías',
  Informe: 'Informes',
  'Informe especial': 'Informes especiales',
}
