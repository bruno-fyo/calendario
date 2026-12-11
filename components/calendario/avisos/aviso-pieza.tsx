'use client'

import { useMemo, useState, useTransition } from 'react'
import { Check, Search, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  armarAvisoPieza,
  conDia,
  emailValido,
  fechaDe,
  LARGO_MAX_NOTA,
  MAX_DESTINATARIOS,
  piezasAvisables,
  responsablesDe,
  tituloPieza,
  detallePieza,
  type Miembro,
} from '@/lib/avisos'
import { htmlAviso } from '@/lib/avisos-mail'
import type { Pieza } from '@/lib/piezas'
import { enviarAvisoPieza, type ResultadoAvisos } from '@/app/actions/avisos'

type Props = {
  hoy: string
  piezas: Pieza[]
  equipo: Miembro[]
  /** Pieza con la que arranca elegida (p. ej. al abrir desde la ficha). */
  piezaInicial?: string
}

function normalizar(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function AvisoPieza({ hoy, piezas, equipo, piezaInicial }: Props) {
  const opciones = useMemo(() => piezasAvisables(piezas, hoy), [piezas, hoy])
  const [busqueda, setBusqueda] = useState('')
  const [piezaId, setPiezaId] = useState(() => piezaInicial ?? opciones[0]?.id ?? '')
  const pieza = opciones.find((p) => p.id === piezaId)
  const [elegidos, setElegidos] = useState<string[]>(() =>
    pieza ? responsablesDe(pieza.responsable, equipo).map((m) => m.nombre) : [],
  )
  const [nota, setNota] = useState('')
  const [verPara, setVerPara] = useState<string | null>(null)
  const [resultado, setResultado] = useState<ResultadoAvisos | null>(null)
  const [enviando, iniciar] = useTransition()

  const filtradas = useMemo(() => {
    const q = normalizar(busqueda.trim())
    if (!q) return opciones
    return opciones.filter((p) => normalizar(`${tituloPieza(p)} ${detallePieza(p)} ${p.responsable ?? ''}`).includes(q))
  }, [opciones, busqueda])

  const elegir = (id: string) => {
    setPiezaId(id)
    const p = opciones.find((o) => o.id === id)
    setElegidos(p ? responsablesDe(p.responsable, equipo).map((m) => m.nombre) : [])
    setResultado(null)
  }

  const destinatarios = equipo.filter((m) => elegidos.includes(m.nombre))
  const sinMail = destinatarios.filter((m) => !emailValido(m.email))
  const previa = destinatarios.find((m) => m.nombre === verPara) ?? destinatarios[0]

  const aviso = useMemo(
    () => (pieza && previa ? armarAvisoPieza(pieza, previa, hoy, nota) : undefined),
    [pieza, previa, hoy, nota],
  )

  const toggle = (nombre: string) => {
    setResultado(null)
    setElegidos((e) => (e.includes(nombre) ? e.filter((n) => n !== nombre) : [...e, nombre]))
  }

  const enviar = () => {
    if (!pieza) return
    setResultado(null)
    iniciar(async () => {
      setResultado(
        await enviarAvisoPieza({ pieza, para: destinatarios.filter((m) => emailValido(m.email)), nota }),
      )
    })
  }

  const validos = destinatarios.length - sinMail.length
  const puedeEnviar = Boolean(pieza) && validos > 0 && destinatarios.length <= MAX_DESTINATARIOS

  if (!opciones.length)
    return (
      <p className="rounded-[14px] bg-ui-suave p-4 text-sm leading-relaxed text-ui-texto2">
        Todavía no hay piezas cargadas para avisar.
      </p>
    )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="ap-buscar" className="text-[13px] font-semibold">
          Pieza
        </label>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ui-texto2" />
          <input
            id="ap-buscar"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por tema, red, medio o responsable"
            className="h-10 w-full rounded-[9px] border border-ui-linea bg-ui-fondo pl-9 pr-3 text-sm text-ui-texto placeholder:text-ui-texto2/60 transition-colors duration-200 hover:border-ui-texto2/50 focus-visible:border-ui"
          />
        </div>
        <ul
          role="listbox"
          aria-label="Piezas"
          className="flex max-h-56 flex-col gap-1 overflow-y-auto rounded-[12px] border border-ui-linea p-1.5"
        >
          {filtradas.length === 0 && (
            <li className="p-3 text-[13px] text-ui-texto2">No hay piezas que coincidan con la búsqueda.</li>
          )}
          {filtradas.map((p) => {
            const activa = p.id === piezaId
            const f = fechaDe(p)
            return (
              <li key={p.id} role="option" aria-selected={activa}>
                <button
                  type="button"
                  onClick={() => elegir(p.id)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-[9px] px-3 py-2 text-left transition-colors duration-150',
                    activa ? 'bg-ui text-blanco' : 'hover:bg-ui-suave',
                  )}
                >
                  <span
                    className={cn(
                      'w-16 shrink-0 pt-0.5 text-[11px] font-bold uppercase tracking-wide',
                      activa ? 'text-blanco/80' : 'text-ui-texto2',
                    )}
                  >
                    {f ? conDia(f) : 'Sin fecha'}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{tituloPieza(p)}</span>
                    <span className={cn('truncate text-xs', activa ? 'text-blanco/80' : 'text-ui-texto2')}>
                      {detallePieza(p)}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold">
          A quién{' '}
          <span className="font-normal text-ui-texto2">
            · arrancan marcados los responsables de la pieza
          </span>
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {equipo.map((m) => {
            const activo = elegidos.includes(m.nombre)
            return (
              <button
                key={m.nombre}
                type="button"
                aria-pressed={activo}
                onClick={() => toggle(m.nombre)}
                className={cn(
                  'flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-all duration-200',
                  activo
                    ? 'border-ui bg-ui font-semibold text-blanco'
                    : 'border-ui-linea font-medium text-ui-texto2 hover:border-ui-texto2/50 hover:bg-ui-suave hover:text-ui-texto',
                )}
              >
                {activo && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
                {m.nombre}
              </button>
            )
          })}
        </div>
        {sinMail.length > 0 && (
          <span className="text-xs text-ui-texto2">
            Sin mail cargado (no les llega): {sinMail.map((m) => m.nombre).join(', ')}
          </span>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="ap-nota" className="text-[13px] font-semibold">
          Mensaje <span className="font-normal text-ui-texto2">(opcional)</span>
        </label>
        <textarea
          id="ap-nota"
          value={nota}
          maxLength={LARGO_MAX_NOTA}
          onChange={(e) => setNota(e.target.value)}
          rows={3}
          placeholder="Por ejemplo: falta el diseño de la placa, ¿lo podés tener para el jueves?"
          className="w-full resize-y rounded-[9px] border border-ui-linea bg-ui-fondo px-3 py-2.5 text-sm leading-relaxed text-ui-texto placeholder:text-ui-texto2/60 transition-colors duration-200 hover:border-ui-texto2/50 focus-visible:border-ui"
        />
        <span className="self-end text-[11px] text-ui-texto2">
          {nota.length}/{LARGO_MAX_NOTA}
        </span>
      </div>

      {aviso && previa ? (
        <div className="flex flex-col overflow-hidden rounded-[14px] border border-ui-linea">
          <div className="flex flex-col gap-0.5 border-b border-ui-linea bg-ui-suave px-4 py-3 text-[13px]">
            <span className="flex flex-wrap items-center gap-x-1">
              <span className="text-ui-texto2">Para: </span>
              {destinatarios.length > 1 ? (
                <select
                  aria-label="Ver la vista previa de"
                  value={previa.nombre}
                  onChange={(e) => setVerPara(e.target.value)}
                  className="h-7 cursor-pointer rounded-[7px] border border-ui-linea bg-ui-fondo px-2 text-[13px] font-semibold text-ui-texto"
                >
                  {destinatarios.map((m) => (
                    <option key={m.nombre} value={m.nombre}>
                      {m.email || `${m.nombre} (sin mail)`}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="font-semibold">{previa.email || `${previa.nombre} (sin mail cargado)`}</span>
              )}
              {destinatarios.length > 1 && (
                <span className="text-ui-texto2">y {destinatarios.length - 1} más (cada uno recibe el suyo)</span>
              )}
            </span>
            <span>
              <span className="text-ui-texto2">Asunto: </span>
              <span className="font-semibold">{aviso.asunto}</span>
            </span>
          </div>
          <iframe
            title={`Vista previa del aviso para ${previa.nombre}`}
            srcDoc={htmlAviso(aviso)}
            sandbox=""
            className="h-[420px] w-full bg-blanco"
          />
        </div>
      ) : (
        <p className="rounded-[14px] bg-ui-suave p-4 text-sm leading-relaxed text-ui-texto2">
          Elegí al menos una persona para ver cómo le llega el mail.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={enviar}
          disabled={!puedeEnviar || enviando}
          className="flex h-10 items-center gap-2 rounded-full bg-ui px-5 text-[13px] font-semibold text-blanco shadow-sm transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:brightness-110 disabled:pointer-events-none disabled:opacity-50 [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5"
        >
          <Send aria-hidden className="size-4" />
          {enviando ? 'Enviando…' : validos === 1 ? 'Enviar a 1 persona' : `Enviar a ${validos} personas`}
        </button>
        <ResultadoEnvio resultado={resultado} />
      </div>
    </div>
  )
}

function ResultadoEnvio({ resultado }: { resultado: ResultadoAvisos | null }) {
  if (!resultado) return null
  return (
    <span role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
      {resultado.enviados > 0 && (
        <span className="flex items-center gap-1.5 text-ok">
          <Check aria-hidden className="size-3.5" strokeWidth={3} />
          {resultado.simulado
            ? 'Listo (simulado: falta configurar el remitente de Microsoft)'
            : resultado.enviados === 1
              ? 'Mail enviado'
              : `${resultado.enviados} mails enviados`}
        </span>
      )}
      {resultado.errores.length > 0 && <span className="text-error">{resultado.errores.join(' · ')}</span>}
    </span>
  )
}
