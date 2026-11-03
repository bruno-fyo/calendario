'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronDown, Newspaper } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  agendaDelMes,
  bannersDelMes,
  DIAS_SEMANA,
  diaCorto,
  nombreDia,
  NOMBRE_EMPRESA,
  plural,
  type DiaAgenda,
  type EmpresaId,
  type Pieza,
} from '@/lib/piezas'
import { setVistaCalendario, useVistaCalendario, type VistaCalendario } from '@/lib/vista-calendario'
import { PiezaAgenda } from './pieza-agenda'
import { EtiquetaEjemplo, Seccion } from './seccion'

type Props = { todas: Pieza[]; onAbrir: (p: Pieza) => void; mes: string; empresas: EmpresaId[]; hoy: string }

export function AgendaMes({ todas, onAbrir, mes, empresas, hoy }: Props) {
  const { offset, dias } = agendaDelMes(todas, mes, empresas)

  return (
    <Seccion
      id="agenda-mes"
      clave="Agenda"
      resto=" del mes"
      bajada="Publicaciones en redes y salidas en prensa, día por día."
      derecha={<Leyenda empresas={empresas} />}
    >
      <Banners banners={bannersDelMes(todas, mes, empresas)} empresas={empresas} onAbrir={onAbrir} />
      <CalendarioMes
        offset={offset}
        dias={dias}
        hoy={hoy}
        onAbrir={onAbrir}
        vacio="No hay publicaciones ni salidas este mes."
      />
    </Seccion>
  )
}

type CalendarioProps = {
  offset: number
  dias: DiaAgenda[]
  hoy: string
  onAbrir: (p: Pieza) => void
  vacio: ReactNode
}

/** Grilla mensual en escritorio y lista de días con piezas en el celular. */
export function CalendarioMes({ offset, dias, hoy, onAbrir, vacio }: CalendarioProps) {
  const vista = useVistaCalendario()
  const habiles = vista === 'habiles'
  const conPiezas = dias.filter((d) => d.piezas.length > 0)

  const diasGrilla = habiles ? dias.filter((d) => d.diaSemana < 5) : dias
  const offsetGrilla = habiles ? (diasGrilla[0]?.diaSemana ?? 0) : offset
  const columnas = habiles ? DIAS_SEMANA.slice(0, 5) : DIAS_SEMANA
  const piezasFinde = habiles
    ? dias.filter((d) => d.diaSemana >= 5).reduce((n, d) => n + d.piezas.length, 0)
    : 0

  return (
    <>
      <div className="hidden flex-col gap-3 md:flex">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SelectorVista vista={vista} />
          {piezasFinde > 0 && (
            <button
              type="button"
              onClick={() => setVistaCalendario('completa')}
              className="rounded-full px-2 py-1 text-xs font-medium text-ui-texto2 underline-offset-4 transition-colors duration-200 hover:text-ui-texto hover:underline"
            >
              {plural(piezasFinde, 'pieza')} el fin de semana · ver semana completa
            </button>
          )}
        </div>
        <div
          className={cn(
            'grid gap-1.5',
            habiles
              ? 'grid-cols-5'
              : 'grid-cols-[repeat(5,minmax(0,1fr))_repeat(2,minmax(0,0.65fr))]',
          )}
        >
          {columnas.map((d) => (
            <div key={d} className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-ui-texto2">
              {d}
            </div>
          ))}
          {Array.from({ length: offsetGrilla }, (_, i) => (
            <div key={`vacio-${i}`} aria-hidden />
          ))}
          {diasGrilla.map((d) => {
            const esHoy = d.fecha === hoy
            const finde = d.diaSemana >= 5
            return (
              <div
                key={d.fecha}
                aria-label={`${nombreDia(d.fecha)} ${d.dia}${esHoy ? ', hoy' : ''}${d.feriado ? `, feriado: ${d.feriado}` : ''}`}
                className={cn(
                  'flex min-h-[118px] flex-col gap-1.5 rounded-[9px] p-1.5 transition-colors duration-200',
                  finde ? 'bg-ui-suave' : 'border border-ui-linea bg-ui-fondo hover:border-ui-texto2/30',
                  esHoy && 'border-2 border-ui',
                )}
              >
                <div className="flex items-center justify-between gap-1 px-0.5">
                  <span className={cn('text-[13px] font-bold', finde ? 'text-ui-texto2' : 'text-ui-texto')}>{d.dia}</span>
                  {esHoy && (
                    <span className="rounded-full bg-ui px-1.5 text-[10px] font-semibold leading-4 text-blanco">Hoy</span>
                  )}
                </div>
                {d.feriado && (
                  <p className="px-0.5 text-[10.5px] leading-tight text-ui-texto2">
                    <span className="font-semibold">Feriado</span> · {d.feriado}
                  </p>
                )}
                {d.piezas.length > 0 && (
                  <ul className="flex flex-col gap-1">
                    {d.piezas.map((p) => (
                      <PiezaAgenda key={p.id} pieza={p} onAbrir={onAbrir} />
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="md:hidden">
        {conPiezas.length === 0 ? (
          <p className="rounded-[14px] bg-ui-suave p-4 text-sm text-ui-texto2">{vacio}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {conPiezas.map((d) => {
              const esHoy = d.fecha === hoy
              return (
                <li
                  key={d.fecha}
                  className={cn(
                    'flex gap-3 rounded-[14px] border border-ui-linea bg-ui-fondo p-3',
                    esHoy && 'border-2 border-ui',
                  )}
                >
                  <div className="flex w-11 shrink-0 flex-col items-center">
                    <span className="text-[11px] font-semibold uppercase text-ui-texto2">{nombreDia(d.fecha)}</span>
                    <span className="text-xl font-bold leading-tight">{d.dia}</span>
                    {esHoy && (
                      <span className="mt-1 rounded-full bg-ui px-1.5 text-[10px] font-semibold leading-4 text-blanco">Hoy</span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    {d.feriado && (
                      <p className="text-xs text-ui-texto2">
                        <span className="font-semibold">Feriado</span> · {d.feriado}
                      </p>
                    )}
                    <ul className="flex flex-col gap-1.5">
                      {d.piezas.map((p) => (
                        <PiezaAgenda key={p.id} pieza={p} onAbrir={onAbrir} />
                      ))}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </>
  )
}

const OPCIONES_VISTA: { id: VistaCalendario; label: string }[] = [
  { id: 'habiles', label: 'Días hábiles' },
  { id: 'completa', label: 'Semana completa' },
]

function SelectorVista({ vista }: { vista: VistaCalendario }) {
  return (
    <div role="radiogroup" aria-label="Vista del calendario" className="flex rounded-full bg-ui-suave p-1">
      {OPCIONES_VISTA.map((o) => {
        const activa = o.id === vista
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={activa}
            onClick={() => setVistaCalendario(o.id)}
            className={cn(
              'h-7 rounded-full px-3.5 text-[13px] transition-all duration-200',
              activa
                ? 'bg-ui-fondo font-bold text-ui-texto shadow-sm'
                : 'font-medium text-ui-texto2 hover:bg-ui-fondo/60 hover:text-ui-texto',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

type LeyendaProps = { empresas: EmpresaId[]; prensa?: boolean; redes?: boolean }

export function Leyenda({ empresas, prensa = true, redes = true }: LeyendaProps) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ui-texto2" aria-label="Referencias">
      {empresas.includes('fyo') && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-4 rounded-sm border-l-[3px] border-l-fyo bg-niebla" />
          fyo
        </li>
      )}
      {empresas.includes('amauta') && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-4 rounded-sm border border-l-[3px] border-am-linea border-l-am-tierra bg-am-crema" />
          Amauta
        </li>
      )}
      {prensa && redes && (
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-4 rounded-sm border border-l-[3px] border-ui-linea border-l-ui bg-blanco" />
          Prensa
        </li>
      )}
      {redes && <li>F = feed · S = story · F|S = ambos</li>}
      {redes && <li>LI LinkedIn · IG Instagram · FB Facebook</li>}
    </ul>
  )
}

type BannersProps = { banners: Pieza[]; empresas: EmpresaId[]; onAbrir: (p: Pieza) => void }

export function Banners({ banners, empresas, onAbrir }: BannersProps) {
  const [abierto, setAbierto] = useState(false)
  const idLista = useId()
  if (banners.length === 0) return null

  const porEmpresa = empresas
    .map((e) => ({ empresa: e, cantidad: banners.filter((b) => b.empresa === e).length }))
    .filter((g) => g.cantidad > 0)

  return (
    <div className="rounded-[14px] border border-ui-linea bg-ui-fondo">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={idLista}
        onClick={() => setAbierto((v) => !v)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left text-sm"
      >
        <Newspaper aria-hidden className="size-4 text-ui-texto2" />
        <span className="font-bold uppercase tracking-wide">Banners</span>
        {porEmpresa.map((g) => (
          <span key={g.empresa} className="rounded-full bg-ui-suave px-2.5 py-0.5 text-[12.5px] text-ui-texto2">
            {NOMBRE_EMPRESA[g.empresa]} · {plural(g.cantidad, 'medio')}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1 text-[13px] font-medium text-ui-texto2">
          {abierto ? 'Ocultar' : 'Ver en qué medios'}
          <ChevronDown aria-hidden className={cn('size-4 transition-transform', abierto && 'rotate-180')} />
        </span>
      </button>
      <ul id={idLista} hidden={!abierto} className="flex flex-col border-t border-ui-linea">
        {banners.map((b) => (
          <li key={b.id} className="border-b border-ui-linea last:border-b-0">
            <button
              type="button"
              onClick={() => onAbrir(b)}
              className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-left text-[13px] transition-all duration-200 hover:bg-ui-suave"
            >
              <span className="w-16 shrink-0 font-semibold text-ui-texto2">{NOMBRE_EMPRESA[b.empresa]}</span>
              <span className="font-medium">{b.medio}</span>
              <span className="text-ui-texto2">
                {b.fecha && diaCorto(b.fecha)}
                {b.fecha_fin && ` al ${diaCorto(b.fecha_fin)}`}
                {b.tentativo && ' · tentativa'}
              </span>
              {b.es_ejemplo && <EtiquetaEjemplo />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
