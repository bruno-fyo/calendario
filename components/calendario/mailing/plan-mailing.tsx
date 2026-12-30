import { Fragment } from 'react'
import { etiquetaCorta, mesesFiscales } from '@/lib/calendario'
import { esVacio } from '@/lib/ficha'
import { ENVIOS_POR_EJERCICIO, filasDelPlan, mailsDe } from '@/lib/mailing'
import { NOMBRE_EMPRESA, type EmpresaId, type Pieza } from '@/lib/piezas'
import { cn } from '@/lib/utils'
import { EstadoPieza } from '../pieza/estado'

type Props = { todas: Pieza[]; empresas: EmpresaId[]; mes: string; onAbrir: (p: Pieza) => void }

export function PlanMailing({ todas, empresas, mes, onAbrir }: Props) {
  const meses = mesesFiscales()

  return (
    <div className="overflow-x-auto rounded-[14px] border border-ui-linea">
      <table className="w-full min-w-[1600px] table-fixed border-collapse text-[13px]">
        <caption className="sr-only">Plan de mailing: tipos de mail por mes</caption>
        <colgroup>
          <col className="w-44" />
          {meses.map((m) => (
            <col key={m} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-ui-linea bg-ui-fondo text-[11px] font-semibold uppercase tracking-wider text-ui-texto2">
            <th scope="col" className="p-3 text-left">
              Tipo
            </th>
            {meses.map((m) => (
              <th
                key={m}
                scope="col"
                aria-current={m === mes ? 'date' : undefined}
                className={cn('p-3 text-center', m === mes && 'bg-noche/40 shadow-[inset_0_-3px_0_var(--ui-marca)]')}
              >
                {etiquetaCorta(m)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empresas.map((e) => {
            const mails = mailsDe(todas, e)
            return (
              <Fragment key={e}>
                <tr data-emp={e} className="border-t border-ui-linea bg-ui-suave">
                  <th scope="colgroup" colSpan={meses.length + 1} className="px-3 py-2 text-left text-[11.5px] font-bold uppercase tracking-wider text-ui">
                    {NOMBRE_EMPRESA[e]}
                  </th>
                </tr>
                {filasDelPlan(todas, e).map((tipo) => {
                  const meta = ENVIOS_POR_EJERCICIO[e]?.[tipo]
                  const hechos = meta ? mails.filter((p) => p.tipo === tipo && meses.includes(p.mes)).length : 0
                  return (
                  <tr key={tipo} data-emp={e} className="border-t border-ui-linea align-top">
                    <th scope="row" className="p-2.5 text-left font-semibold text-ui-texto">
                      {tipo}
                      {meta ? (
                        <span className="mt-1 block text-[11.5px] font-normal leading-snug text-ui-texto2">
                          Trimestral · {meta} por ejercicio
                          <br />
                          {hechos > meta ? (
                            <strong className="font-semibold text-ui-texto">
                              Hay {hechos} cargados: sobran {hechos - meta}
                            </strong>
                          ) : (
                            `${hechos} de ${meta} cargados`
                          )}
                        </span>
                      ) : null}
                    </th>
                    {meses.map((m) => {
                      const celda = mails.filter((p) => p.tipo === tipo && p.mes === m)
                      return (
                        <td key={m} className={cn('p-1.5', m === mes && 'bg-ui-marca/10')}>
                          {celda.length === 0 ? (
                            <span className="block p-1.5 text-ui-texto2" aria-label="Sin envío">
                              —
                            </span>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {celda.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => onAbrir(p)}
                                  className="flex flex-col items-start gap-1.5 rounded-lg border border-ui-linea border-l-[3px] border-l-ui-marca bg-ui-fondo px-2 py-1.5 text-left text-ui-texto transition-all duration-200 hover:bg-ui-suave"
                                >
                                  {esVacio(p.tema) ? (
                                    <em className="text-ui-texto2">A definir</em>
                                  ) : (
                                    <span className="text-pretty font-medium leading-snug">{p.tema}</span>
                                  )}
                                  <EstadoPieza estado={p.estado} />
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                  )
                })}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
