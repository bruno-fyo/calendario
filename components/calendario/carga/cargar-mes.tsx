'use client'

import { useMemo, useState, type ChangeEvent } from 'react'
import { AlertTriangle, ChevronDown, FileUp, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { mesesFiscales } from '@/lib/calendario'
import { leerExcelAmauta, leerHtmlFyo, type ResultadoLectura } from '@/lib/carga-mes'
import { NOMBRE_EMPRESA, diaCorto, metaPieza, nombreDia, plural, type EmpresaId, type Pieza } from '@/lib/piezas'
import { Modal } from '../pieza/modal'

type Props = {
  piezas: Pieza[]
  empresaInicial: EmpresaId
  mesInicial: string
  onConfirmar: (empresa: EmpresaId, mes: string, nuevas: Pieza[]) => void
  onCerrar: () => void
}

const ARCHIVO: Record<EmpresaId, { accept: string; ayuda: string }> = {
  fyo: { accept: '.html,.htm,text/html', ayuda: 'El HTML del calendario (con "const POSTS = [ ... ]").' },
  amauta: { accept: '.xlsx,.xls', ayuda: 'El Excel con una fila por publicación. Las filas sin título se ignoran.' },
}

const ACEPTA = '.html,.htm,text/html,.xlsx,.xls'

function empresaDeArchivo(f: File): EmpresaId | null {
  const nombre = f.name.toLowerCase()
  if (/\.html?$/.test(nombre) || f.type === 'text/html') return 'fyo'
  if (/\.xlsx?$/.test(nombre)) return 'amauta'
  return null
}

function etiquetaMes(mes: string) {
  const [a, m] = mes.split('-').map(Number)
  const t = new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return t.charAt(0).toUpperCase() + t.slice(1)
}

function ordenar(lista: Pieza[]) {
  return [...lista].sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''))
}

export function CargarMes({ piezas, empresaInicial, mesInicial, onConfirmar, onCerrar }: Props) {
  const meses = useMemo(() => {
    const lista = mesesFiscales()
    return lista.includes(mesInicial) ? lista : [mesInicial, ...lista]
  }, [mesInicial])
  const [empresa, setEmpresa] = useState<EmpresaId>(empresaInicial)
  const [mes, setMes] = useState(mesInicial)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [resultado, setResultado] = useState<ResultadoLectura | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [leyendo, setLeyendo] = useState(false)

  const actuales = useMemo(
    () => ordenar(piezas.filter((p) => p.empresa === empresa && p.mes === mes && p.eje === 'rrss')),
    [piezas, empresa, mes],
  )

  async function leer(f: File, emp: EmpresaId, m: string) {
    setLeyendo(true)
    setError(null)
    setResultado(null)
    try {
      const r = emp === 'fyo' ? leerHtmlFyo(await f.text(), m) : leerExcelAmauta(await f.arrayBuffer(), m)
      setResultado({ ...r, piezas: ordenar(r.piezas) })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo leer el archivo.')
    } finally {
      setLeyendo(false)
    }
  }

  function cambiarEmpresa(e: EmpresaId) {
    setEmpresa(e)
    setArchivo(null)
    setResultado(null)
    setError(null)
  }

  function cambiarMes(m: string) {
    setMes(m)
    if (archivo) leer(archivo, empresa, m)
  }

  function elegirArchivo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    setArchivo(f)
    if (!f) {
      setResultado(null)
      return
    }
    const detectada = empresaDeArchivo(f)
    if (!detectada) {
      setResultado(null)
      setError('Ese tipo de archivo no lo puedo leer. Subí el HTML de fyo o el Excel de Amauta.')
      return
    }
    setEmpresa(detectada)
    leer(f, detectada, mes)
  }

  const nuevas = resultado?.piezas ?? []
  const puedeConfirmar = nuevas.length > 0 && !leyendo

  return (
    <Modal
      empresa={empresa}
      titulo="Cargar el mes"
      idTitulo="titulo-cargar-mes"
      onCerrar={onCerrar}
      pie={
        <>
          <button
            type="button"
            onClick={onCerrar}
            className="h-10 rounded-full px-4 text-sm font-semibold text-ui-texto2 transition-colors duration-200 hover:bg-ui-suave hover:text-ui-texto"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!puedeConfirmar}
            onClick={() => onConfirmar(empresa, mes, nuevas)}
            className="h-10 rounded-full bg-ui px-5 text-sm font-semibold text-blanco shadow-sm transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:brightness-110 disabled:pointer-events-none disabled:opacity-40"
          >
            {actuales.length > 0 ? 'Reemplazar el mes' : 'Cargar publicaciones'}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-pretty text-sm leading-relaxed text-ui-texto2">
          Subí el calendario de redes del mes. Antes de guardar te muestro qué se agrega y qué se reemplaza. Al confirmar,
          las publicaciones de redes de esa empresa en ese mes quedan solo las del archivo.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-xs font-semibold text-ui-texto2">Empresa</legend>
            <div role="radiogroup" aria-label="Empresa" className="flex rounded-full bg-ui-suave p-1">
              {(['fyo', 'amauta'] as const).map((e) => (
                <button
                  key={e}
                  type="button"
                  role="radio"
                  aria-checked={empresa === e}
                  onClick={() => cambiarEmpresa(e)}
                  className={cn(
                    'h-8 rounded-full px-4 text-[13px] transition-all duration-200',
                    empresa === e
                      ? 'bg-ui-fondo font-bold text-ui-texto shadow-sm'
                      : 'font-medium text-ui-texto2 hover:bg-ui-fondo/60 hover:text-ui-texto',
                  )}
                >
                  {NOMBRE_EMPRESA[e]}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-ui-texto2">
            Mes
            <select
              value={mes}
              onChange={(e) => cambiarMes(e.target.value)}
              className="h-10 cursor-pointer rounded-[10px] border border-ui-linea bg-ui-fondo px-3 text-sm font-semibold text-ui-texto transition-colors duration-200 hover:border-ui-texto2/50"
            >
              {meses.map((m) => (
                <option key={m} value={m}>
                  {etiquetaMes(m)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label
          className={cn(
            'group flex cursor-pointer flex-col items-center gap-2 rounded-[14px] border-2 border-dashed px-4 py-6 text-center transition-all duration-200',
            archivo ? 'border-ui-marca/50 bg-ui-suave/60' : 'border-ui-linea hover:border-ui-marca/60 hover:bg-ui-suave/60',
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-ui-suave text-ui-marca transition-transform duration-200 group-hover:-translate-y-0.5">
            {leyendo ? <RefreshCw className="size-5 animate-spin" aria-hidden /> : <FileUp className="size-5" aria-hidden />}
          </span>
          <span className="text-sm font-semibold text-ui-texto">
            {archivo ? archivo.name : `Elegí el archivo de ${NOMBRE_EMPRESA[empresa]}`}
          </span>
          <span className="text-xs leading-relaxed text-ui-texto2">
            {archivo ? 'Tocá para elegir otro.' : ARCHIVO[empresa].ayuda}
          </span>
                <input key={empresa} type="file" accept={ACEPTA} onChange={elegirArchivo} className="sr-only" />
        </label>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-[12px] bg-error-bg px-4 py-3 text-sm font-medium text-error">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}

        {resultado && (
          <section aria-labelledby="resumen-carga" className="flex flex-col gap-5">
            <h3 id="resumen-carga" className="text-pretty font-titulo text-lg font-bold leading-snug">
              {nuevas.length === 0
                ? 'El archivo no tiene publicaciones para cargar.'
                : `Se ${nuevas.length === 1 ? 'agrega' : 'agregan'} ${plural(nuevas.length, 'publicación', 'publicaciones')}${
                    actuales.length > 0
                      ? ` y se ${actuales.length === 1 ? 'reemplaza la' : 'reemplazan las'} ${actuales.length} que había`
                      : ''
                  }.`}
              <span className="block text-sm font-medium text-ui-texto2">
                {NOMBRE_EMPRESA[empresa]} · {etiquetaMes(mes)}
              </span>
            </h3>

            {resultado.fallidas.length > 0 && (
              <ListaCarga titulo={`No se pudieron leer (${resultado.fallidas.length})`} tono="alerta" abierta>
                {resultado.fallidas.map((f, i) => (
                  <li key={i} className="flex flex-col gap-0.5 px-4 py-2.5">
                    <span className="text-sm font-semibold text-ui-texto">{f.fila}</span>
                    <span className="text-xs text-error">{f.motivo}</span>
                  </li>
                ))}
              </ListaCarga>
            )}

            {nuevas.length > 0 && (
              <ListaCarga titulo={`Se agregan (${nuevas.length})`} tono="ok" abierta>
                {nuevas.map((p) => (
                  <FilaPieza key={p.id} p={p} />
                ))}
              </ListaCarga>
            )}

            {actuales.length > 0 && nuevas.length > 0 && (
              <ListaCarga titulo={`Se reemplazan (${actuales.length})`} tono="neutro">
                {actuales.map((p) => (
                  <FilaPieza key={p.id} p={p} tachada />
                ))}
              </ListaCarga>
            )}
          </section>
        )}
      </div>
    </Modal>
  )
}

function ListaCarga({
  titulo,
  tono,
  abierta,
  children,
}: {
  titulo: string
  tono: 'ok' | 'alerta' | 'neutro'
  abierta?: boolean
  children: React.ReactNode
}) {
  return (
    <details open={abierta} className="group overflow-hidden rounded-[14px] border border-ui-linea">
      <summary
        className={cn(
          'flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold transition-colors duration-200 hover:bg-ui-suave [&::-webkit-details-marker]:hidden',
          tono === 'ok' && 'text-ok',
          tono === 'alerta' && 'text-error',
          tono === 'neutro' && 'text-ui-texto2',
        )}
      >
        {titulo}
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-ui-texto2 transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <ul className="max-h-72 divide-y divide-ui-linea overflow-y-auto border-t border-ui-linea">{children}</ul>
    </details>
  )
}

function FilaPieza({ p, tachada }: { p: Pieza; tachada?: boolean }) {
  return (
    <li className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-150 hover:bg-ui-suave/60">
      <span className="flex w-12 shrink-0 flex-col items-center leading-tight">
        <span className="text-[10px] font-semibold uppercase text-ui-texto2">{p.fecha ? nombreDia(p.fecha) : '—'}</span>
        <span className="text-sm font-bold tabular-nums">{p.fecha ? diaCorto(p.fecha) : ''}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('truncate text-sm font-semibold', tachada && 'text-ui-texto2 line-through')}>
          {p.tema ?? 'Sin título'}
        </span>
        <span className="truncate text-xs text-ui-texto2">
          {[metaPieza(p), p.eje_com, p.tipo_pieza].filter(Boolean).join(' · ')}
        </span>
      </span>
    </li>
  )
}
