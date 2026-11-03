import { parseExpressionAt, type Node } from 'acorn'
import { read, utils, SSF } from 'xlsx'
import type { EmpresaId, Pieza } from './piezas'

export type FilaFallida = { fila: string; motivo: string }
export type ResultadoLectura = { piezas: Pieza[]; fallidas: FilaFallida[] }

const RED_FYO: Record<string, string> = { LI: 'LinkedIn', IG: 'Instagram', X: 'X', FB: 'Facebook' }
const FORMATO_FYO: Record<string, string> = { FIS: 'Feed + Story', F: 'Feed', S: 'Story' }
const EJE_FYO: Record<string, string> = {
  branding: 'Branding',
  ecosistema: 'Branding',
  mercados: 'Experiencia del cliente',
  marca: 'Experiencia del colaborador',
}

const RED_AMAUTA: Record<string, string> = { IG: 'Instagram', LKD: 'LinkedIn' }
const EJE_AMAUTA: Record<string, string> = {
  marca: 'Branding',
  producto: 'Experiencia del cliente',
  'marca empleadora': 'Experiencia del colaborador',
}

function idNuevo(empresa: EmpresaId, mes: string, i: number) {
  return `carga-${empresa}-${mes}-${Date.now().toString(36)}-${i + 1}`
}

function diasDelMes(mes: string) {
  const [a, m] = mes.split('-').map(Number)
  return new Date(Date.UTC(a, m, 0)).getUTCDate()
}

function texto(v: unknown): string {
  return typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : ''
}

/* ─── fyo: HTML con `const POSTS = [...]` ─── */

/**
 * Convierte el nodo del árbol sintáctico en un valor, aceptando solo literales
 * (objetos, listas, textos, números). Cualquier otra cosa corta la lectura:
 * así el código del archivo nunca se ejecuta.
 */
function literal(n: Node): unknown {
  const nodo = n as Node & Record<string, any>
  switch (nodo.type) {
    case 'Literal':
      return nodo.value
    case 'TemplateLiteral':
      if (nodo.expressions.length) throw new Error('texto con expresiones')
      return nodo.quasis.map((q: any) => q.value.cooked).join('')
    case 'ArrayExpression':
      return nodo.elements.map((e: Node | null) => (e ? literal(e) : null))
    case 'ObjectExpression':
      return Object.fromEntries(
        nodo.properties.map((p: any) => {
          if (p.type !== 'Property' || p.computed) throw new Error('propiedad no literal')
          const clave = p.key.type === 'Identifier' ? p.key.name : String(p.key.value)
          return [clave, literal(p.value)]
        }),
      )
    case 'UnaryExpression':
      if (nodo.operator === '-') return -(literal(nodo.argument) as number)
      throw new Error('operador no permitido')
    default:
      throw new Error(`valor no literal (${nodo.type})`)
  }
}

function postsDelHtml(html: string): Record<string, unknown>[] {
  const m = /\b(?:const|let|var)\s+POSTS\s*=\s*/.exec(html)
  if (!m) throw new Error('No encontré "const POSTS = [ ... ]" en el archivo.')
  const nodo = parseExpressionAt(html, m.index + m[0].length, { ecmaVersion: 'latest' })
  const valor = literal(nodo)
  if (!Array.isArray(valor)) throw new Error('POSTS no es una lista.')
  return valor as Record<string, unknown>[]
}

export function leerHtmlFyo(html: string, mes: string): ResultadoLectura {
  const posts = postsDelHtml(html)
  const tope = diasDelMes(mes)
  const piezas: Pieza[] = []
  const fallidas: FilaFallida[] = []

  posts.forEach((post, i) => {
    const titulo = texto(post.shortTitle)
    const fila = titulo || `Publicación ${i + 1}`
    const dia = Number(post.date)
    if (!titulo) return fallidas.push({ fila, motivo: 'No tiene título.' })
    if (!Number.isInteger(dia) || dia < 1 || dia > tope)
      return fallidas.push({ fila, motivo: `El día "${post.date ?? ''}" no existe en el mes.` })

    const formato = FORMATO_FYO[texto(post.fmt).toUpperCase()]
    const canales = (Array.isArray(post.canales) ? post.canales : []).map((c) => texto(c).toUpperCase())
    const redes = [...new Set(canales.map((c) => RED_FYO[c]).filter(Boolean))]
    if (redes.length === 0) return fallidas.push({ fila, motivo: 'No tiene redes reconocibles (LI, IG, X, FB).' })

    const copiesOrig = (post.copies && typeof post.copies === 'object' ? post.copies : {}) as Record<string, unknown>
    const copy: Record<string, string> = {}
    for (const [clave, valor] of Object.entries(copiesOrig)) {
      const t = texto(valor)
      if (!t) continue
      const destino = formato === 'Story' ? 'Story' : (RED_FYO[clave.toUpperCase()] ?? clave)
      copy[destino] = copy[destino] ? `${copy[destino]}\n\n${t}` : t
    }

    const dims = (Array.isArray(post.dims) ? post.dims : []).map(texto).filter(Boolean)
    const objetivo = texto(post.objetivo)
    const notas = [objetivo && `Objetivo: ${objetivo}`, texto(post.notas)].filter(Boolean).join(' ')
    const tipoPieza = texto(post.formato)

    piezas.push({
      id: idNuevo('fyo', mes, i),
      empresa: 'fyo',
      eje: 'rrss',
      mes,
      fecha: `${mes}-${String(dia).padStart(2, '0')}`,
      estado: 'Planificado',
      tema: titulo,
      eje_com: EJE_FYO[texto(post.eje).toLowerCase()],
      eje_original: texto(post.eje) || undefined,
      redes,
      formato,
      tipo_pieza: tipoPieza || undefined,
      unidad: texto(post.unidad) || undefined,
      copy: Object.keys(copy).length ? copy : undefined,
      diseno: {
        requiere: true,
        pieza: texto(post.pieza) || tipoPieza || undefined,
        medidas: dims.length ? dims : undefined,
        notas: notas || undefined,
      },
      origen: 'Carga del mes (HTML)',
    })
  })

  return { piezas, fallidas }
}

/* ─── Amauta: Excel con una fila por publicación ─── */

function normal(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function fechaExcel(v: unknown): string | null {
  if (typeof v === 'number') {
    const d = SSF.parse_date_code(v)
    if (!d) return null
    return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`
  }
  const t = texto(v)
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(t)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const ar = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t)
  if (ar) return `${ar[3]}-${ar[2].padStart(2, '0')}-${ar[1].padStart(2, '0')}`
  return null
}

export function leerExcelAmauta(datos: ArrayBuffer, mes: string): ResultadoLectura {
  const libro = read(datos, { type: 'array' })
  const hoja = libro.Sheets[libro.SheetNames[0]]
  if (!hoja) throw new Error('El archivo no tiene hojas.')
  const filas = utils.sheet_to_json<unknown[]>(hoja, { header: 1, defval: null, raw: true })
  const encabezado = (filas[0] ?? []).map((c) => normal(texto(c)))

  const col = (nombre: string, ocurrencia = 0) => {
    let vistas = 0
    for (let i = 0; i < encabezado.length; i++) {
      if (encabezado[i] === nombre && vistas++ === ocurrencia) return i
    }
    return -1
  }
  const c = {
    red: col('red social'),
    tipo: col('tipo de contenido'),
    fecha: col('fecha de salida del posteo'),
    eje: col('eje de comunicacion'),
    categoria: col('tipo de contenido', 1),
    titulo: col('titulo/nombre'),
    diseno: col('necesidad de diseno'),
    cantidad: col('cantidad de piezas disenadas'),
  }
  const faltan = Object.entries({ 'Red Social': c.red, 'Fecha de salida del posteo': c.fecha, 'Título/Nombre': c.titulo })
    .filter(([, i]) => i < 0)
    .map(([n]) => n)
  if (faltan.length) throw new Error(`Faltan columnas en el Excel: ${faltan.join(', ')}.`)

  const piezas: Pieza[] = []
  const fallidas: FilaFallida[] = []

  filas.slice(1).forEach((f, i) => {
    const celda = (j: number) => (j >= 0 ? f[j] : null)
    const titulo = texto(celda(c.titulo))
    if (!titulo) return
    const fila = `Fila ${i + 2}: ${titulo}`

    const fecha = fechaExcel(celda(c.fecha))
    if (!fecha) return fallidas.push({ fila, motivo: 'La fecha no se pudo leer.' })
    if (fecha.slice(0, 7) !== mes) return fallidas.push({ fila, motivo: `La fecha ${fecha} no es del mes elegido.` })

    const redOrig = texto(celda(c.red)).toUpperCase()
    const red = RED_AMAUTA[redOrig]
    if (!red) return fallidas.push({ fila, motivo: `La red "${redOrig || 'vacía'}" no se reconoce (IG o LKD).` })

    const tipo = texto(celda(c.tipo))
    const ejeOrig = texto(celda(c.eje))
    const necesidad = texto(celda(c.diseno))
    const cantidadCelda = celda(c.cantidad)
    const cantidad = typeof cantidadCelda === 'number' && !isNaN(cantidadCelda) && !isDateCell(hoja, i + 1, c.cantidad)
      ? cantidadCelda
      : undefined

    piezas.push({
      id: idNuevo('amauta', mes, i),
      empresa: 'amauta',
      eje: 'rrss',
      mes,
      fecha,
      estado: 'Planificado',
      tema: titulo,
      eje_com: EJE_AMAUTA[normal(ejeOrig)],
      eje_original: ejeOrig || undefined,
      redes: [red],
      formato: normal(tipo) === 'story' ? 'Story' : 'Feed',
      tipo_pieza: tipo || undefined,
      categoria: texto(celda(c.categoria)) || undefined,
      diseno: {
        requiere: Boolean(necesidad) || cantidad !== undefined,
        pieza: tipo || undefined,
        notas: necesidad || undefined,
        cantidad,
      },
      origen: 'Carga del mes (Excel)',
    })
  })

  return { piezas, fallidas }
}

/** Una celda con formato de fecha (p. ej. "1/1/1900") no es una cantidad aunque guarde un número. */
function isDateCell(hoja: ReturnType<typeof read>['Sheets'][string], fila: number, col: number) {
  if (col < 0) return false
  const celda = hoja[utils.encode_cell({ r: fila, c: col })]
  return Boolean(celda?.z && SSF.is_date(celda.z))
}
