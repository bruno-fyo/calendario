import datos from '@/data/datos_prueba.json'

export type Empresa = 'todas' | 'fyo' | 'amauta'
export type Rol = 'editor' | 'lector'
export type Pestana = 'resumen' | 'contenidos' | 'redes' | 'prensa' | 'mailing'

export const EMPRESAS: { id: Empresa; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'fyo', label: 'fyo' },
  { id: 'amauta', label: 'Amauta' },
]

export const PESTANAS: { id: Pestana; label: string }[] = [
  { id: 'resumen', label: 'Resumen del mes' },
  { id: 'contenidos', label: 'Contenidos' },
  { id: 'redes', label: 'Redes sociales' },
  { id: 'prensa', label: 'Prensa' },
  { id: 'mailing', label: 'Mailing' },
]

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

type AnioFiscal = { desde: string; hasta: string }

function leerAnioFiscal(): AnioFiscal {
  const item = datos.catalogos.configuracion.find((c) => c.clave === 'anio_fiscal')
  const valor = item?.valor as AnioFiscal | undefined
  return valor ?? { desde: '2026-10', hasta: '2027-09' }
}

function partes(mes: string) {
  const [anio, m] = mes.split('-').map(Number)
  return { anio, m }
}

/** Lista de meses AAAA-MM del año fiscal configurado. */
export function mesesFiscales(): string[] {
  const { desde, hasta } = leerAnioFiscal()
  const lista: string[] = []
  let { anio, m } = partes(desde)
  const fin = partes(hasta)
  while (anio < fin.anio || (anio === fin.anio && m <= fin.m)) {
    lista.push(`${anio}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) {
      m = 1
      anio += 1
    }
  }
  return lista
}

/** Día de hoy (AAAA-MM-DD) en la zona horaria de Argentina, sin depender del reloj del navegador. */
export function diaDeHoy(hoy = new Date()): string {
  const partesFecha = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(hoy)
  const valor = (tipo: string) => partesFecha.find((p) => p.type === tipo)?.value
  return `${valor('year')}-${valor('month')}-${valor('day')}`
}

/** Mes actual (AAAA-MM) en la zona horaria de Argentina. */
export function mesDeHoy(hoy = new Date()): string {
  return diaDeHoy(hoy).slice(0, 7)
}

/** "nov 26" */
export function etiquetaCorta(mes: string): string {
  const { anio, m } = partes(mes)
  return `${MESES_CORTOS[m - 1]} ${String(anio).slice(-2)}`
}

/** "noviembre 2026" */
export function etiquetaLarga(mes: string): string {
  const { anio, m } = partes(mes)
  return `${MESES_LARGOS[m - 1]} ${anio}`
}

export function esEmpresa(v: string | null): v is Empresa {
  return v === 'todas' || v === 'fyo' || v === 'amauta'
}

export function esPestana(v: string | null): v is Pestana {
  return PESTANAS.some((p) => p.id === v)
}
