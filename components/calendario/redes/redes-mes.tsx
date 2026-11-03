'use client'

import { useState } from 'react'
import { etiquetaLarga, type Empresa } from '@/lib/calendario'
import { agendaDelMes, empresasDe, NOMBRE_EMPRESA, piezasDelMes, plural, type Pieza } from '@/lib/piezas'
import { CalendarioMes, Leyenda } from '../resumen/agenda-mes'
import { EtiquetaEjemplo, Seccion } from '../resumen/seccion'
import { EstadoPieza } from '../pieza/estado'
import { fechaDePieza, FiltroChips, porFecha, TODOS } from './filtro-chips'

const EJES = ['Branding', 'Experiencia del cliente', 'Experiencia del colaborador']
const REDES = ['LinkedIn', 'Instagram', 'X', 'Facebook']

const LINEAMIENTOS = [
  { titulo: 'Noticias de mercado', texto: 'sumar posteos periódicos con novedades del mercado.' },
  {
    titulo: 'Webinars',
    texto:
      'piezas complementarias antes y después (invitación, recordatorio y resumen) y videos cortos de los disertantes, como adelanto y como cierre.',
  },
  { titulo: 'Eventos', texto: 'revisar el desempeño de los posteos después de cada evento.' },
  {
    titulo: 'Formatos',
    texto:
      'seguir midiendo; los carruseles vienen funcionando bien. Cargá los resultados en cada publicación para compararlos en el Resumen.',
  },
]

type Props = { todas: Pieza[]; mes: string; empresa: Empresa; hoy: string; onAbrir: (p: Pieza) => void }

export function RedesMes({ todas, mes, empresa, hoy, onAbrir }: Props) {
  const [eje, setEje] = useState(TODOS)
  const [red, setRed] = useState(TODOS)
  const empresas = empresasDe(empresa)

  const pasa = (p: Pieza) =>
    p.eje === 'rrss' && (eje === TODOS || p.eje_com === eje) && (red === TODOS || (p.redes ?? []).includes(red))

  const { offset, dias } = agendaDelMes(todas, mes, empresas, pasa)
  const filas = piezasDelMes(todas, mes, empresas).filter(pasa).sort(porFecha)

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-[var(--margen)] py-10">
      <Seccion
        id="titulo-pestana"
        nivel="h1"
        antes="Redes sociales · "
        clave={etiquetaLarga(mes)}
        bajada={`${plural(filas.length, 'publicación', 'publicaciones')}.`}
        derecha={<Leyenda empresas={empresas} prensa={false} />}
      >
        <Lineamientos />

        <div className="flex flex-col gap-3">
          <FiltroChips etiqueta="Eje de comunicación" opciones={EJES} valor={eje} textoTodos="Todos" onCambiar={setEje} />
          <FiltroChips etiqueta="Red" opciones={REDES} valor={red} textoTodos="Todas" onCambiar={setRed} />
        </div>

        <CalendarioMes
          offset={offset}
          dias={dias}
          hoy={hoy}
          onAbrir={onAbrir}
          vacio="No hay publicaciones con estos filtros este mes."
        />
      </Seccion>

      <Seccion id="detalle-publicaciones" antes="Detalle de " clave="publicaciones">
        {filas.length === 0 ? (
          <p className="text-sm text-ui-texto2">Sin publicaciones con estos filtros.</p>
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-ui-linea">
            <table className="w-full min-w-[980px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-ui-linea bg-ui-fondo text-left text-[11px] font-semibold uppercase tracking-wider text-ui-texto2">
                  {['Fecha', 'Empresa', 'Eje', 'Red', 'Formato', 'Título de la temática', 'Diseño', 'Estado'].map((c) => (
                    <th key={c} scope="col" className="p-3">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => onAbrir(p)}
                    className="cursor-pointer border-t border-ui-linea align-top transition-all duration-200 hover:bg-ui-suave"
                  >
                    <td className="whitespace-nowrap p-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onAbrir(p)
                        }}
                        className="text-left hover:underline"
                        aria-label={`Abrir ${p.tema || 'publicación'} del ${fechaDePieza(p)}`}
                      >
                        {fechaDePieza(p)}
                      </button>
                    </td>
                    <td className="p-3 font-semibold text-ui">{NOMBRE_EMPRESA[p.empresa]}</td>
                    <td className="p-3">{p.eje_com || '—'}</td>
                    <td className="p-3">{(p.redes ?? []).join(', ') || '—'}</td>
                    <td className="p-3">{p.formato || '—'}</td>
                    <td className="p-3">
                      <span className="flex flex-wrap items-center gap-1.5">
                        {p.tema || 'A definir'}
                        {p.es_ejemplo && <EtiquetaEjemplo />}
                      </span>
                    </td>
                    <td className="p-3 text-ui-texto2">{textoDiseno(p)}</td>
                    <td className="p-3">
                      <EstadoPieza estado={p.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Seccion>
    </div>
  )
}

function textoDiseno(p: Pieza): string {
  if (p.diseno?.requiere === false) return 'No requiere'
  return p.diseno?.pieza || p.tipo_pieza || '—'
}

function Lineamientos() {
  return (
    <aside aria-labelledby="lineamientos" className="flex flex-col gap-3 rounded-[14px] bg-ui-suave p-5">
      <h2 id="lineamientos" className="text-[12.5px] font-bold uppercase tracking-wide text-ui">
        Lineamientos acordados
      </h2>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
        {LINEAMIENTOS.map((l) => (
          <li key={l.titulo} className="text-pretty">
            <strong>{l.titulo}:</strong> {l.texto}
          </li>
        ))}
      </ul>
      <p className="text-xs text-ui-texto2">Reunión de seguimiento · 3 de noviembre de 2026</p>
    </aside>
  )
}
