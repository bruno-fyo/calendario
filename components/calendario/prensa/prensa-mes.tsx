'use client'

import { useState } from 'react'
import { Info } from 'lucide-react'
import { etiquetaLarga, type Empresa, type Rol } from '@/lib/calendario'
import {
  agendaDelMes,
  bannersDelMes,
  empresasDe,
  esBanner,
  NOMBRE_EMPRESA,
  piezasDelMes,
  plural,
  type EmpresaId,
  type Pieza,
} from '@/lib/piezas'
import { Banners, CalendarioMes, Leyenda } from '../resumen/agenda-mes'
import { EtiquetaEjemplo, Seccion } from '../resumen/seccion'
import { EstadoPieza } from '../pieza/estado'
import { fechaDePieza, FiltroChips, porFecha, TODOS } from '../redes/filtro-chips'

const EJES_PRENSA: Record<EmpresaId, string[]> = {
  fyo: ['Branding', 'Conocedores de mercado'],
  amauta: ['Branding', 'Producto'],
}

const FYO_SIN_PRENSA_DESDE = '2026-11'
const AMAUTA_PLAN_HASTA = '2026-12'

const AVISO: Record<EmpresaId, string> = {
  fyo: 'fyo no tiene acciones de prensa contratadas desde noviembre 2026.',
  amauta: 'Amauta: plan de prensa vigente hasta diciembre 2026.',
}

function motivoSinPrensa(empresa: EmpresaId, mes: string): string | null {
  if (empresa === 'fyo' && mes >= FYO_SIN_PRENSA_DESDE) return AVISO.fyo
  if (empresa === 'amauta' && mes > AMAUTA_PLAN_HASTA)
    return 'Amauta tiene el plan de prensa definido hasta diciembre 2026.'
  return null
}

type Props = {
  todas: Pieza[]
  mes: string
  empresa: Empresa
  hoy: string
  rol: Rol
  onAbrir: (p: Pieza) => void
  onAgregar: () => void
}

export function PrensaMes({ todas, mes, empresa, hoy, rol, onAbrir, onAgregar }: Props) {
  const [eje, setEje] = useState(TODOS)
  const empresas = empresasDe(empresa)
  const ejes = [...new Set(empresas.flatMap((e) => EJES_PRENSA[e]))]

  const pasa = (p: Pieza) => p.eje === 'prensa' && (eje === TODOS || p.eje_com === eje)

  const { offset, dias } = agendaDelMes(todas, mes, empresas, pasa)
  const banners = bannersDelMes(todas, mes, empresas, pasa)
  const conFecha = piezasDelMes(todas, mes, empresas).filter((p) => pasa(p) && !esBanner(p))
  const filas = [...banners, ...conFecha.sort(porFecha)]

  const sinNada = filas.length === 0
  const sinPrensaEnElMes = empresas.filter(
    (e) => !todas.some((p) => p.eje === 'prensa' && p.empresa === e && p.mes === mes),
  )
  const motivos = sinPrensaEnElMes.map((e) => motivoSinPrensa(e, mes)).filter(Boolean)
  const mensajeVacio =
    eje !== TODOS && motivos.length === 0
      ? 'No hay salidas de prensa con este eje en el mes.'
      : motivos.length > 0
        ? motivos.join(' ')
        : 'No hay salidas de prensa cargadas este mes.'

  return (
    <div className="mx-auto flex max-w-[1320px] flex-col gap-14 px-[var(--margen)] py-10">
      <Seccion
        id="titulo-pestana"
        nivel="h1"
        antes="Prensa · "
        clave={etiquetaLarga(mes)}
        bajada={`${plural(conFecha.length, 'salida con fecha', 'salidas con fecha')} y ${plural(
          banners.length,
          'acción de presencia continua',
          'acciones de presencia continua',
        )}.`}
        derecha={<Leyenda empresas={empresas} redes={false} />}
      >
        <p className="flex items-start gap-2.5 rounded-[10px] bg-ui-suave px-4 py-3 text-[13.5px] leading-relaxed">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ui-texto2" />
          <span className="text-pretty">
            <strong className="text-plan">Fechas tentativas:</strong> las salidas pueden moverse según la agenda de cada
            medio. {empresas.map((e) => AVISO[e]).join(' ')}
          </span>
        </p>

        <FiltroChips etiqueta="Eje de comunicación" opciones={ejes} valor={eje} textoTodos="Todos" onCambiar={setEje} />

        {sinNada ? (
          <div className="flex flex-col items-center gap-4 rounded-[14px] bg-ui-suave px-6 py-8 text-center">
            <p className="text-pretty text-[15px] text-ui-texto2">{mensajeVacio}</p>
            {rol === 'editor' && (
              <button
                type="button"
                onClick={onAgregar}
                className="inline-flex h-9 items-center rounded-full border border-ui-linea bg-ui-fondo px-4 text-[13.5px] font-medium transition-all duration-200 hover:bg-ui-suave"
              >
                Agregar al calendario
              </button>
            )}
          </div>
        ) : (
          <>
            <Banners banners={banners} empresas={empresas} onAbrir={onAbrir} />
            <CalendarioMes
              offset={offset}
              dias={dias}
              hoy={hoy}
              onAbrir={onAbrir}
              vacio="Este mes solo hay banners (presencia continua)."
            />
          </>
        )}
      </Seccion>

      <Seccion id="detalle-salidas" antes="Detalle de " clave="salidas">
        {sinNada ? (
          <p className="text-sm text-ui-texto2">Sin salidas con estos filtros.</p>
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-ui-linea">
            <table className="w-full min-w-[900px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-ui-linea bg-ui-fondo text-left text-[11px] font-semibold uppercase tracking-wider text-ui-texto2">
                  {['Fecha', 'Empresa', 'Eje', 'Medio', 'Tipo de contenido', 'Tema / vocero', 'Estado'].map((c) => (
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
                        className="flex flex-col text-left hover:underline"
                        aria-label={`Abrir salida en ${p.medio || 'medio a definir'} ${fechaDePieza(p)}`}
                      >
                        <span>{fechaDePieza(p)}</span>
                        {p.tentativo && <span className="text-[11.5px] font-semibold text-prod">Tentativa</span>}
                      </button>
                    </td>
                    <td className="p-3 font-semibold text-ui">{NOMBRE_EMPRESA[p.empresa]}</td>
                    <td className="p-3">{p.eje_com || '—'}</td>
                    <td className="p-3">{p.medio || 'A definir'}</td>
                    <td className="p-3">{p.formato || p.tipo || '—'}</td>
                    <td className="p-3">
                      <span className="flex flex-wrap items-center gap-1.5">
                        {[p.tema, p.persona].filter(Boolean).join(' · ') || 'A definir'}
                        {p.es_ejemplo && <EtiquetaEjemplo />}
                      </span>
                    </td>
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
