'use client'

import { useState, type FormEvent } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Rol } from '@/lib/calendario'
import { AREAS_PENDIENTES, type EstadoPendiente, type Pendiente } from '@/lib/piezas'
import { corta } from '@/lib/avisos'
import { EQUIPO } from '@/lib/ficha'
import { Seccion } from './seccion'

const SIGUIENTE: Record<EstadoPendiente, EstadoPendiente> = {
  Pendiente: 'En curso',
  'En curso': 'Hecho',
  Hecho: 'Pendiente',
}

type Props = {
  pendientes: Pendiente[]
  rol: Rol
  hoy?: string
  onCambiar: (lista: Pendiente[]) => void
}

export function PendientesEquipo({ pendientes, rol, hoy, onCambiar }: Props) {
  const esEditor = rol === 'editor'
  const abiertos = pendientes.filter((p) => p.estado !== 'Hecho').length
  const areas = AREAS_PENDIENTES.filter((a) => pendientes.some((p) => p.area === a))

  const avanzar = (id: string) =>
    onCambiar(pendientes.map((p) => (p.id === id ? { ...p, estado: SIGUIENTE[p.estado] } : p)))
  const quitar = (id: string) => onCambiar(pendientes.filter((p) => p.id !== id))

  return (
    <Seccion
      id="pendientes-equipo"
      clave="Pendientes"
      resto=" del equipo"
      bajada={`${plural(abiertos)}. Salen de las reuniones de seguimiento.${esEditor ? ' Tocá el casillero para pasar de pendiente a en curso y a hecho.' : ''}`}
    >
      {esEditor && <AltaRapida onAgregar={(p) => onCambiar([...pendientes, p])} />}

      {areas.length === 0 ? (
        <p className="rounded-[14px] bg-ui-suave p-4 text-sm text-ui-texto2">No hay pendientes cargados.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {areas.map((area) => (
            <section key={area} aria-label={area} className="flex flex-col gap-2.5 rounded-[14px] bg-ui-suave p-4">
              <h3 className="rotulo-grupo text-ui-texto2">{area}</h3>
              <ul className="flex flex-col gap-2">
                {pendientes
                  .filter((p) => p.area === area)
                  .map((p) => (
                    <ItemPendiente
                      key={p.id}
                      pendiente={p}
                      hoy={hoy}
                      editable={esEditor}
                      onAvanzar={() => avanzar(p.id)}
                      onQuitar={() => quitar(p.id)}
                    />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Seccion>
  )
}

function plural(n: number) {
  return n === 1 ? '1 abierto' : `${n} abiertos`
}

function ItemPendiente({
  pendiente,
  hoy,
  editable,
  onAvanzar,
  onQuitar,
}: {
  pendiente: Pendiente
  hoy?: string
  editable: boolean
  onAvanzar: () => void
  onQuitar: () => void
}) {
  const { estado } = pendiente
  const hecho = estado === 'Hecho'
  const vencido = Boolean(pendiente.vence && hoy && pendiente.vence < hoy)

  return (
    <li className="flex items-start gap-3 rounded-[9px] bg-ui-fondo p-3">
      <button
        type="button"
        disabled={!editable}
        onClick={onAvanzar}
        aria-label={`Estado: ${estado}.${editable ? ` Pasar a ${SIGUIENTE[estado]}.` : ''}`}
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-all duration-200 disabled:cursor-default',
          estado === 'Pendiente' && 'border-ui-linea bg-ui-fondo hover:border-ui',
          estado === 'En curso' && 'border-prod bg-prod-bg',
          hecho && 'border-ok bg-ok text-blanco',
        )}
      >
        {estado === 'En curso' && <span aria-hidden className="size-2 rounded-[2px] bg-prod" />}
        {hecho && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={cn('text-pretty text-sm font-medium leading-snug', hecho && 'text-ui-texto2 line-through')}>
          {pendiente.tarea}
        </p>
        <p className="text-pretty text-[12.5px] leading-relaxed text-ui-texto2">
          {pendiente.responsable || 'A definir'} ·{' '}
          <span className={cn('font-semibold', estado === 'En curso' && 'text-prod', hecho && 'text-ok')}>{estado}</span>
          {pendiente.nota && ` · ${pendiente.nota}`}
          {pendiente.vence && !hecho && (
            <>
              {' · '}
              <span className={cn('font-semibold', vencido && 'text-error')}>
                {vencido ? 'Venció' : 'Vence'} {corta(pendiente.vence)}
              </span>
            </>
          )}
        </p>
      </div>
      {editable && (
        <button
          type="button"
          onClick={onQuitar}
          aria-label={`Quitar pendiente: ${pendiente.tarea}`}
          className="flex size-6 shrink-0 items-center justify-center rounded-full text-ui-texto2 transition-all duration-200 hover:bg-ui-suave hover:text-ui-texto"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </li>
  )
}

function AltaRapida({ onAgregar }: { onAgregar: (p: Pendiente) => void }) {
  const [tarea, setTarea] = useState('')
  const [responsable, setResponsable] = useState('')
  const [area, setArea] = useState<string>(AREAS_PENDIENTES[0])
  const [vence, setVence] = useState('')

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const texto = tarea.trim()
    if (!texto) return
    onAgregar({
      id: `p-${Date.now()}`,
      tarea: texto,
      responsable: responsable.trim(),
      area,
      estado: 'Pendiente',
      ...(vence && { vence }),
    })
    setTarea('')
    setResponsable('')
    setVence('')
  }

  const campo =
    'h-[42px] rounded-[9px] border border-ui-linea bg-ui-fondo px-3 text-sm text-ui-texto placeholder:text-ui-texto2 focus-visible:border-ui'

  return (
    <form onSubmit={enviar} className="flex flex-col gap-2 md:flex-row" aria-label="Agregar pendiente">
      <label className="sr-only" htmlFor="pend-tarea">
        Nuevo pendiente
      </label>
      <input
        id="pend-tarea"
        value={tarea}
        onChange={(e) => setTarea(e.target.value)}
        placeholder="Nuevo pendiente"
        className={cn(campo, 'md:flex-1')}
      />
      <label className="sr-only" htmlFor="pend-resp">
        Responsable
      </label>
      <input
        id="pend-resp"
        value={responsable}
        onChange={(e) => setResponsable(e.target.value)}
        placeholder="Responsable(s)"
        list="pend-equipo"
        className={cn(campo, 'md:w-48')}
      />
      <datalist id="pend-equipo">
        {EQUIPO.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <label className="sr-only" htmlFor="pend-vence">
        Vence
      </label>
      <input
        id="pend-vence"
        type="date"
        value={vence}
        onChange={(e) => setVence(e.target.value)}
        title="Fecha de vencimiento"
        className={cn(campo, 'md:w-40', !vence && 'text-ui-texto2')}
      />
      <label className="sr-only" htmlFor="pend-area">
        Área
      </label>
      <select id="pend-area" value={area} onChange={(e) => setArea(e.target.value)} className={cn(campo, 'md:w-44')}>
        {AREAS_PENDIENTES.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <button
        type="submit"
        disabled={!tarea.trim()}
        className="flex h-[42px] items-center justify-center gap-2 rounded-full bg-ui px-5 text-[13px] font-medium text-blanco transition-all duration-200 hover:opacity-90 disabled:opacity-50"
      >
        <Plus aria-hidden className="size-4" />
        Agregar
      </button>
    </form>
  )
}
