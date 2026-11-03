'use client'

import { useId, useState } from 'react'
import { etiquetaLarga, mesesFiscales, type Rol } from '@/lib/calendario'
import { EQUIPO } from '@/lib/ficha'
import {
  eventosDe,
  mailDelEvento,
  mailParaEvento,
  SEGMENTO_EVENTO,
  textoCalendarizado,
  type Evento,
} from '@/lib/mailing'
import { NOMBRE_EMPRESA, type EmpresaId, type Pieza } from '@/lib/piezas'
import { Seccion } from '../resumen/seccion'

type Props = {
  todas: Pieza[]
  empresas: EmpresaId[]
  empresaPorDefecto: EmpresaId
  mes: string
  rol: Rol
  eventos: Evento[]
  onCambiarEventos: (e: Evento[]) => void
  onAbrir: (p: Pieza) => void
  onNuevoMail: (p: Pieza) => void
}

const capitalizar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export function EventosComunicar({
  todas,
  empresas,
  empresaPorDefecto,
  mes,
  rol,
  eventos,
  onCambiarEventos,
  onAbrir,
  onNuevoMail,
}: Props) {
  const visibles = eventosDe(eventos, empresas)
  const editor = rol === 'editor'

  return (
    <Seccion
      id="eventos-comunicar"
      antes="Eventos "
      clave="a comunicar"
      bajada={
        <span className="block max-w-[600px]">
          Participación en eventos para comunicar por mail a clientes potenciales, segmentados por perfil y potencial.
          Matías calendariza los envíos y coordina las piezas con Bruno.
        </span>
      }
    >
      {visibles.length === 0 ? (
        <p className="text-sm text-ui-texto2">No hay eventos cargados.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibles.map((ev) => {
            const mail = mailDelEvento(todas, ev)
            return (
              <li key={ev.id} className="flex flex-col gap-3 rounded-[14px] bg-ui-suave p-4">
                <h3 className="text-base font-bold text-ui">{ev.nombre}</h3>
                <dl className="flex flex-col gap-1 text-[13px] leading-relaxed text-ui-texto2">
                  <div>
                    <dt className="sr-only">Empresa y fecha</dt>
                    <dd>
                      {ev.empresa ? NOMBRE_EMPRESA[ev.empresa] : 'Empresa a confirmar'} · {ev.cuando}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Equipo</dt>
                    <dd>
                      Responsable: {ev.responsable} · Piezas: {ev.piezas}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Segmento</dt>
                    <dd>Segmento: {ev.segmento}</dd>
                  </div>
                </dl>
                {mail ? (
                  <button
                    type="button"
                    onClick={() => onAbrir(mail)}
                    className="self-start text-[13px] font-semibold text-ok hover:underline"
                  >
                    {'✓ Calendarizado: '}
                    {textoCalendarizado(mail)}
                  </button>
                ) : (
                  <p className="text-[13px] font-semibold text-prod">Sin calendarizar</p>
                )}
                {editor && (
                  <div className="mt-auto flex flex-wrap gap-2">
                    {!mail && (
                      <button
                        type="button"
                        onClick={() => onNuevoMail(mailParaEvento(ev, empresaPorDefecto, mes))}
                        className="inline-flex h-8 items-center rounded-full bg-ui-marca px-3.5 text-[13px] font-semibold text-ui-marca-tx transition-all duration-200 hover:opacity-90"
                      >
                        Calendarizar envío
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onCambiarEventos(eventos.filter((x) => x.id !== ev.id))}
                      className="inline-flex h-8 items-center rounded-full border border-ui-linea bg-ui-fondo px-3.5 text-[13px] font-medium transition-all duration-200 hover:bg-ui-suave"
                      aria-label={`Quitar el evento ${ev.nombre}`}
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {editor && (
        <AltaEvento
          empresaFija={empresas.length === 1 ? empresas[0] : null}
          onAgregar={(ev) => onCambiarEventos([...eventos, ev])}
        />
      )}
    </Seccion>
  )
}

function AltaEvento({ empresaFija, onAgregar }: { empresaFija: EmpresaId | null; onAgregar: (e: Evento) => void }) {
  const id = useId()
  const [nombre, setNombre] = useState('')
  const [empresa, setEmpresa] = useState<string>('')
  const [mes, setMes] = useState('')
  const meses = mesesFiscales()

  return (
    <form
      aria-label="Agregar evento"
      className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]"
      onSubmit={(e) => {
        e.preventDefault()
        const limpio = nombre.trim()
        if (!limpio) return
        const emp = (empresa || null) as EmpresaId | null
        onAgregar({
          id: `ev-${Date.now()}`,
          nombre: limpio,
          empresa: emp,
          mes: mes || null,
          cuando: mes ? capitalizar(etiquetaLarga(mes)) : 'Fecha a confirmar',
          responsable: EQUIPO.includes('Matías') ? 'Matías' : EQUIPO[0],
          piezas: 'Bruno',
          segmento: SEGMENTO_EVENTO,
        })
        setNombre('')
        setEmpresa('')
        setMes('')
      }}
    >
      <label htmlFor={`${id}-nombre`} className="sr-only">
        Nombre del evento
      </label>
      <input
        id={`${id}-nombre`}
        className="campo"
        placeholder="Nuevo evento"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        required
      />
      <label htmlFor={`${id}-empresa`} className="sr-only">
        Empresa
      </label>
      <select id={`${id}-empresa`} className="campo" value={empresa} onChange={(e) => setEmpresa(e.target.value)}>
        <option value="">Empresa a confirmar</option>
        {(['fyo', 'amauta'] as const).map((e) => (
          <option key={e} value={e}>
            {NOMBRE_EMPRESA[e]}
            {empresaFija && empresaFija !== e ? ' (se ve en Todas)' : ''}
          </option>
        ))}
      </select>
      <label htmlFor={`${id}-mes`} className="sr-only">
        Fecha
      </label>
      <select id={`${id}-mes`} className="campo" value={mes} onChange={(e) => setMes(e.target.value)}>
        <option value="">Fecha a confirmar</option>
        {meses.map((m) => (
          <option key={m} value={m}>
            {capitalizar(etiquetaLarga(m))}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="inline-flex h-[42px] items-center justify-center rounded-full bg-ui-marca px-5 text-[13.5px] font-semibold text-ui-marca-tx transition-all duration-200 hover:opacity-90"
      >
        Agregar evento
      </button>
    </form>
  )
}
