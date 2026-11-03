import { Check } from 'lucide-react'
import { etiquetaCorta, type Rol } from '@/lib/calendario'
import { reservaFyo } from '@/lib/contenidos'
import type { Pieza } from '@/lib/piezas'
import { EstadoPieza } from '../pieza/estado'
import { EtiquetaEjemplo, Seccion } from '../resumen/seccion'

type Props = {
  todas: Pieza[]
  mes: string
  rol: Rol
  onAbrir: (p: Pieza) => void
  onActualizar: (p: Pieza) => void
}

export function Reserva({ todas, mes, rol, onAbrir, onActualizar }: Props) {
  const lista = reservaFyo(todas)
  return (
    <Seccion
      id="reserva"
      antes="Reserva y "
      clave="contenidos alternativos"
      bajada="Contenidos opcionales de fyo: no son compromiso del calendario. Sirven para reemplazar uno que se cae (cancelado o sin validar a tiempo) o, con aprobación y capacidad de producción, para sumar un segundo contenido en el mes."
    >
      {lista.length === 0 ? (
        <p className="text-sm text-ui-texto2">No hay contenidos en la reserva.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {lista.map((p) => (
            <li
              key={p.id}
              className="flex flex-col justify-between gap-4 rounded-[14px] border border-ui-linea bg-ui-fondo p-4"
            >
              <div className="flex flex-col gap-1.5">
                <span className="rotulo-grupo text-[11px] text-ui">
                  {[etiquetaCorta(p.mes), p.tipo, p.plan_id].filter(Boolean).join(' · ')}
                </span>
                <button type="button" onClick={() => onAbrir(p)} className="text-left text-sm font-semibold hover:underline">
                  {p.tema || 'A definir'}
                </button>
                {p.descripcion && <p className="text-pretty text-[12.5px] text-ui-texto2">{p.descripcion}</p>}
                <span className="mt-1 flex flex-wrap items-center gap-2 text-[12px]">
                  <EstadoPieza estado={p.estado} />
                  {p.es_ejemplo && <EtiquetaEjemplo />}
                  {p.tematicas?.map((t) => (
                    <span key={t} className="font-medium text-ui">
                      {t}
                    </span>
                  ))}
                </span>
              </div>

              {p.activo ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-ok">
                    <Check aria-hidden className="size-3.5" />
                    {`Activado en ${etiquetaCorta(p.mes)}`}
                  </span>
                  {rol === 'editor' && (
                    <button
                      type="button"
                      onClick={() => onActualizar({ ...p, activo: false })}
                      className="h-8 rounded-full border border-ui-linea px-3 text-[12.5px] font-medium"
                    >
                      Volver a la reserva
                    </button>
                  )}
                </div>
              ) : (
                rol === 'editor' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onActualizar({ ...p, activo: true })}
                      className="h-8 rounded-full bg-ui px-3.5 text-[12.5px] font-semibold text-blanco"
                    >
                      {`Activar en ${etiquetaCorta(p.mes)}`}
                    </button>
                    {p.mes !== mes && (
                      <button
                        type="button"
                        onClick={() => onActualizar({ ...p, mes, activo: true })}
                        className="h-8 rounded-full border border-ui-linea px-3.5 text-[12.5px] font-medium"
                      >
                        {`Usar en ${etiquetaCorta(mes)}`}
                      </button>
                    )}
                  </div>
                )
              )}
            </li>
          ))}
        </ul>
      )}
    </Seccion>
  )
}
