'use client'

import { useId, useState, type ReactNode } from 'react'
import { CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Rol } from '@/lib/calendario'
import { briefProveedor, camposFicha, esVacio, pestanasCopy, tituloFicha } from '@/lib/ficha'
import type { Pieza } from '@/lib/piezas'
import { EtiquetaEjemplo } from '../resumen/seccion'
import { ADefinir, EstadoPieza } from './estado'
import { Modal } from './modal'
import { TextoMarcado } from './texto-marcado'

type Props = {
  pieza: Pieza
  todas: Pieza[]
  rol: Rol
  onCerrar: () => void
  onEditar: () => void
  onEliminar: () => void
  onSeCae: () => void
  onPublicar: () => void
}

export function FichaPieza({ pieza, todas, rol, onCerrar, onEditar, onEliminar, onSeCae, onPublicar }: Props) {
  const idTitulo = useId()
  const [confirmar, setConfirmar] = useState(false)
  const esEditor = rol === 'editor'
  const seCae = pieza.empresa === 'fyo' && pieza.eje === 'contenidos' && pieza.estado !== 'Descartado'
  const puedePublicar = pieza.estado !== 'Publicado' && pieza.estado !== 'Descartado'

  const pie = esEditor ? (
    confirmar ? (
      <>
        <span className="mr-auto text-sm font-medium" role="alert">
          ¿Eliminar esta pieza? No se puede deshacer.
        </span>
        <BotonSecundario onClick={() => setConfirmar(false)}>Cancelar</BotonSecundario>
        <button
          type="button"
          onClick={onEliminar}
          className="flex h-10 items-center gap-2 rounded-full bg-error px-5 text-sm font-semibold text-blanco transition-all duration-200 hover:opacity-90"
        >
          <Trash2 aria-hidden className="size-4" />
          Sí, eliminar
        </button>
      </>
    ) : (
      <>
        <button
          type="button"
          onClick={() => setConfirmar(true)}
          className="flex h-10 items-center gap-2 rounded-full border border-error/40 px-5 text-sm text-error transition-all duration-200 hover:bg-error-bg"
        >
          <Trash2 aria-hidden className="size-4" />
          Eliminar
        </button>
        {seCae && <BotonSecundario onClick={onSeCae}>Se cae: cancelar y reemplazar</BotonSecundario>}
        {puedePublicar && (
          <button
            type="button"
            onClick={onPublicar}
            className="flex h-10 items-center gap-2 rounded-full bg-ok px-5 text-sm font-semibold text-blanco transition-all duration-200 hover:opacity-90"
          >
            <CheckCircle2 aria-hidden className="size-4" />
            Marcar como publicada
          </button>
        )}
        <button
          type="button"
          onClick={onEditar}
          className="flex h-10 items-center gap-2 rounded-full bg-ui-marca px-5 text-sm font-semibold text-ui-marca-tx transition-all duration-200 hover:opacity-90"
        >
          <Pencil aria-hidden className="size-4" />
          Editar
        </button>
      </>
    )
  ) : undefined

  return (
    <Modal empresa={pieza.empresa} titulo={tituloFicha(pieza)} idTitulo={idTitulo} onCerrar={onCerrar} pie={pie}>
      {pieza.es_ejemplo && (
        <p className="mb-4 flex items-center gap-2 text-[13px] text-ui-texto2">
          <EtiquetaEjemplo /> Pieza de ejemplo para mostrar cómo se ve la ficha completa.
        </p>
      )}
      <DatosPieza campos={camposFicha(pieza, todas)} />

      {pieza.eje === 'rrss' && (
        <>
          <CopySugerido pieza={pieza} />
          <NecesidadDiseno pieza={pieza} />
          <ResultadosPieza pieza={pieza} />
        </>
      )}
    </Modal>
  )
}

type CampoFicha = ReturnType<typeof camposFicha>[number]

const CAMPOS_LARGOS = new Set([
  'Título de la temática',
  'Tema',
  'Temática',
  'Tema / vocero',
  'Descripción',
  'Observaciones',
])

const SEPARADOR_LISTA: Record<string, string> = { Redes: ', ', Temáticas: ' · ' }

function ValorCampo({ campo }: { campo: CampoFicha }) {
  if (campo.estado) return <EstadoPieza estado={campo.valor} />
  if (esVacio(campo.valor)) return <ADefinir />
  const sep = SEPARADOR_LISTA[campo.etiqueta]
  if (sep) {
    return (
      <span className="flex flex-wrap gap-1.5">
        {String(campo.valor)
          .split(sep)
          .map((v) => (
            <span
              key={v}
              className="inline-flex h-6 items-center rounded-full bg-ui-marca/10 px-2.5 text-xs font-semibold text-ui-texto"
            >
              {v}
            </span>
          ))}
      </span>
    )
  }
  return <>{campo.valor}</>
}

function DatosPieza({ campos }: { campos: CampoFicha[] }) {
  const cortos = campos.filter((c) => !CAMPOS_LARGOS.has(c.etiqueta))
  const largos = campos.filter((c) => CAMPOS_LARGOS.has(c.etiqueta))

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {cortos.map((c, i) => (
          <div
            key={`${c.etiqueta}-${i}`}
            className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-ui-linea bg-ui-suave/60 px-3.5 py-2.5"
          >
            <dt className="text-xs text-ui-texto2">{c.etiqueta}</dt>
            <dd className="text-pretty text-sm font-semibold leading-snug">
              <ValorCampo campo={c} />
            </dd>
          </div>
        ))}
      </dl>
      {largos.length > 0 && (
        <dl className="flex flex-col gap-3">
          {largos.map((c, i) => (
            <div key={`${c.etiqueta}-${i}`} className="flex flex-col gap-1">
              <dt className="text-xs text-ui-texto2">{c.etiqueta}</dt>
              <dd className="whitespace-pre-wrap text-pretty text-sm font-medium leading-relaxed">
                <ValorCampo campo={c} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

function BotonSecundario({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center rounded-full border border-ui-linea px-5 text-sm transition-all duration-200 hover:bg-ui-suave"
    >
      {children}
    </button>
  )
}

function Bloque({ titulo, etiqueta, children }: { titulo: string; etiqueta?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-6 flex flex-col gap-3 border-t border-ui-linea pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="subtitulo-ficha">{titulo}</h3>
        {etiqueta}
      </div>
      {children}
    </section>
  )
}

function Insignia({ children, tono }: { children: ReactNode; tono: 'aviso' | 'info' }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold',
        tono === 'aviso' ? 'bg-prod-bg text-prod' : 'bg-plan-bg text-plan',
      )}
    >
      {children}
    </span>
  )
}

function BotonCopiar({ texto, etiqueta }: { texto: string; etiqueta: string }) {
  const [hecho, setHecho] = useState(false)
  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(texto)
          setHecho(true)
          setTimeout(() => setHecho(false), 1800)
        }}
        className="flex h-9 items-center rounded-full border border-ui-linea px-4 text-[13px] font-medium transition-all duration-200 hover:bg-ui-suave"
      >
        <span aria-live="polite">{hecho ? 'Copiado' : etiqueta}</span>
      </button>
    </div>
  )
}

function CajaTexto({ texto, empresa }: { texto: string; empresa: Pieza['empresa'] }) {
  return (
    <div
      className={cn(
        'whitespace-pre-wrap rounded-xl p-4 text-sm leading-relaxed',
        empresa === 'amauta' ? 'border-l-[3px] border-am-verde bg-ui-suave' : 'bg-ui-suave',
      )}
    >
      <TextoMarcado texto={texto} />
    </div>
  )
}

function CopySugerido({ pieza }: { pieza: Pieza }) {
  const pestanas = pestanasCopy(pieza)
  const [activa, setActiva] = useState(pestanas[0])
  const idBase = useId()
  if (pestanas.length === 0) return null
  const actual = pestanas.includes(activa) ? activa : pestanas[0]
  const texto = pieza.copy?.[actual] ?? ''

  return (
    <Bloque titulo="Copy sugerido" etiqueta={<Insignia tono="aviso">Sugerido · revisar antes de publicar</Insignia>}>
      <div role="tablist" aria-label="Red" className="flex flex-wrap gap-2">
        {pestanas.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            id={`${idBase}-${p}`}
            aria-selected={p === actual}
            aria-controls={`${idBase}-panel`}
            onClick={() => setActiva(p)}
            className={cn(
              'h-8 rounded-full px-3.5 text-[13px] transition-all duration-200',
              p === actual
                ? 'bg-ui-marca font-semibold text-ui-marca-tx'
                : 'border border-ui-linea text-ui-texto hover:bg-ui-suave',
            )}
          >
            {p}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={`${idBase}-${actual}`} className="flex flex-col gap-3">
        {esVacio(texto) ? (
          <p className="rounded-xl bg-ui-suave p-4 text-sm">
            <ADefinir />
          </p>
        ) : (
          <>
            <CajaTexto texto={texto} empresa={pieza.empresa} />
            <BotonCopiar texto={texto} etiqueta="Copiar texto" />
          </>
        )}
      </div>
    </Bloque>
  )
}

function NecesidadDiseno({ pieza }: { pieza: Pieza }) {
  const d = pieza.diseno ?? {}
  const requiere = d.requiere !== false
  const insignia = d.requiere === true ? 'Requiere diseño' : d.requiere === false ? 'Sin pieza nueva' : 'Diseño a definir'

  return (
    <Bloque
      titulo="Necesidad de diseño"
      etiqueta={<Insignia tono="info">{insignia}</Insignia>}
    >
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-[150px_1fr] sm:gap-y-3">
        <dt className="pt-2 text-[13px] text-ui-texto2 sm:pt-0">Pieza</dt>
        <dd className="text-sm font-medium">{esVacio(d.pieza) ? <ADefinir /> : d.pieza}</dd>
        <dt className="pt-2 text-[13px] text-ui-texto2 sm:pt-0">Medidas</dt>
        <dd className="text-sm font-medium">
          {d.medidas?.length ? d.medidas.map((m) => <span key={m} className="block">{m}</span>) : <ADefinir />}
        </dd>
      </dl>
      <div className="rounded-xl bg-ui-suave p-4">
        <p className="mb-2 text-[13px] text-ui-texto2">Qué va en cada placa</p>
        {d.placas?.length ? (
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed">
            {d.placas.map((pl, i) => (
              <li key={i} className="text-pretty">
                <TextoMarcado texto={pl} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm">
            <ADefinir />
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[13px] text-ui-texto2">Notas para el proveedor</p>
        <p className="whitespace-pre-wrap text-pretty text-sm leading-relaxed">
          {esVacio(d.notas) ? <ADefinir /> : <TextoMarcado texto={d.notas!} />}
        </p>
      </div>
      {requiere && <BotonCopiar texto={briefProveedor(pieza)} etiqueta="Copiar brief para el proveedor" />}
    </Bloque>
  )
}

const FMT = new Intl.NumberFormat('es-AR')

function ResultadosPieza({ pieza }: { pieza: Pieza }) {
  const r = pieza.resultados
  const hay = r && (r.alcance != null || r.interacciones != null || r.clics != null)

  return (
    <Bloque titulo="Resultados">
      {hay ? (
        <>
          <dl className="grid grid-cols-3 gap-3">
            {(
              [
                ['Alcance', r.alcance],
                ['Interacciones', r.interacciones],
                ['Clics', r.clics],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 rounded-xl bg-ui-suave p-3">
                <dt className="text-xs text-ui-texto2">{k}</dt>
                <dd className="font-titulo text-xl font-bold tabular-nums">{v != null ? FMT.format(v) : '—'}</dd>
              </div>
            ))}
          </dl>
          {!esVacio(r.notas) && <p className="text-pretty text-sm leading-relaxed text-ui-texto2">{r.notas}</p>}
        </>
      ) : (
        <p className="text-sm text-ui-texto2">Todavía no hay resultados cargados.</p>
      )}
    </Bloque>
  )
}
