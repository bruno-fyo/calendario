import { Check, Info } from 'lucide-react'
import { etiquetaCorta, mesesFiscales } from '@/lib/calendario'
import {
  contenidosFyoDelMes,
  CULTIVANDO,
  estadoDelMes,
  FILAS_FYO,
  MESES_CULTIVANDO,
  PUNTO_VERTICAL,
  VERTICALES_LEYENDA,
  verticalSugerida,
} from '@/lib/contenidos'
import { cuenta, type EmpresaId, type Pieza } from '@/lib/piezas'
import { cn } from '@/lib/utils'
import { claseEstado } from '../pieza/estado'
import { EtiquetaEjemplo, Seccion } from '../resumen/seccion'

type Props = {
  todas: Pieza[]
  mes: string
  empresas: EmpresaId[]
  onAbrir: (p: Pieza) => void
}

const TARJETA =
  'group flex w-full flex-col gap-1.5 rounded-[10px] border bg-ui-fondo p-2.5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-marca'

function Rotulo({ punto, texto }: { punto: string; texto: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-ui-texto2">
      <span aria-hidden className={cn('size-2 shrink-0 rounded-full', punto)} />
      {texto}
    </span>
  )
}

function PildoraEstado({ texto }: { texto: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-full px-2 text-[10px] font-semibold',
        claseEstado(texto, 'bg-ui-suave text-ui-texto'),
      )}
    >
      {texto}
    </span>
  )
}

function TarjetaFyo({ p, onAbrir }: { p: Pieza; onAbrir: (p: Pieza) => void }) {
  const vertical = p.vertical || 'Transversal'
  return (
    <button
      type="button"
      onClick={() => onAbrir(p)}
      className={cn(
        TARJETA,
        p.propuesta ? 'border-dashed border-ui-texto2/40 hover:border-ui' : 'border-ui-linea hover:border-ui/40',
      )}
    >
      <Rotulo punto={PUNTO_VERTICAL[vertical] ?? PUNTO_VERTICAL.Transversal} texto={vertical} />
      <span className="text-[12.5px] font-semibold leading-snug text-ui-texto text-pretty group-hover:text-ui">
        {p.tema || 'A definir'}
      </span>
      <span className="flex flex-wrap items-center gap-1">
        {p.propuesta ? (
          <span className="inline-flex h-5 items-center rounded-full border border-dashed border-ui-texto2/50 px-2 text-[10px] font-semibold text-ui-texto2">
            Propuesta
          </span>
        ) : (
          <PildoraEstado texto={p.estado || 'A definir'} />
        )}
        {p.prioridad === 'opcional' && (
          <span className="text-[10px] font-medium text-ui-texto2">Opcional</span>
        )}
        {p.es_ejemplo && <EtiquetaEjemplo />}
      </span>
    </button>
  )
}

function TarjetaAmauta({ p, onAbrir }: { p: Pieza; onAbrir: (p: Pieza) => void }) {
  return (
    <button type="button" onClick={() => onAbrir(p)} className={cn(TARJETA, 'border-am-linea hover:border-am-tierra/40')}>
      <Rotulo punto="bg-am-tierra" texto={p.persona ? `Desarrolla ${p.persona}` : 'Sin responsable'} />
      <span className="text-[12.5px] font-semibold leading-snug text-ui-texto text-pretty group-hover:text-am-tierra">
        {p.tema || 'A definir'}
      </span>
      <span className="flex flex-wrap items-center gap-1">
          <span
            className={cn(
              'inline-flex h-5 items-center rounded-full px-2 text-[10px] font-semibold',
              claseEstado(p.estado, 'bg-am-suave text-am-tierra'),
            )}
          >
          {p.estado || 'A definir'}
        </span>
        {p.es_ejemplo && <EtiquetaEjemplo />}
      </span>
    </button>
  )
}

function Vacio() {
  return <span className="text-ui-texto2">{'—'}</span>
}

export function PlanContenidos({ todas, mes, empresas, onAbrir }: Props) {
  const meses = mesesFiscales()
  const conFyo = empresas.includes('fyo')
  const conAmauta = empresas.includes('amauta')
  const celda = (m: string) => cn('min-w-[150px] border-t border-ui-linea p-2 align-top', m === mes && 'bg-ui-marca/10')

  const bajada = [
    conFyo &&
      'fyo: el punto de color marca la vertical; las piezas con borde punteado son propuestas que todavía se validan con el Equipo de Análisis.',
    conAmauta && `Amauta: ${CULTIVANDO} sale cada dos meses (${MESES_CULTIVANDO}); cada edición tiene un responsable y un tema.`,
    'Es un calendario tentativo. Hacé clic en una pieza para ver el detalle o editarla.',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Seccion id="plan-contenidos" antes="Plan de " clave="contenidos" resto=" por mes" bajada={bajada}>
      {conFyo && (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-ui-texto2">
            {VERTICALES_LEYENDA.map((v) => (
              <li key={v} className="flex items-center gap-1.5">
                <span aria-hidden className={cn('size-2.5 rounded-[3px]', PUNTO_VERTICAL[v])} />
                {v}
              </li>
            ))}
          </ul>
          <p className="flex items-start gap-2.5 rounded-[12px] bg-ui-suave p-3.5 text-[13px] leading-relaxed text-ui-texto">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ui" />
            <span className="text-pretty">
              <strong className="font-semibold text-ui">Regla:</strong> 1 contenido principal por mes; un segundo solo si se
              activa uno opcional de la reserva, con aprobación y capacidad de producción (máximo 2). La vertical rota entre
              las cuatro. La fila «Contenido del mes» marca si falta o si se pasa del máximo.
            </span>
          </p>
        </div>
      )}

      <div className="overflow-x-auto rounded-[14px] border border-ui-linea">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="bg-ui-fondo">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-[150px] bg-ui-fondo p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-ui-texto2"
              >
                Contenido
              </th>
              {meses.map((m) => (
                <th
                  key={m}
                  scope="col"
                  aria-current={m === mes ? 'date' : undefined}
                  className={cn(
                    'p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-ui-texto2',
                    m === mes && 'bg-ui-marca/10 text-ui shadow-[inset_0_-2px_0_var(--ui-marca)]',
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    {etiquetaCorta(m)}
                    {m === mes && <span className="rounded-full bg-ui px-1.5 py-px text-[9px] font-bold text-blanco">Actual</span>}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {conFyo && (
              <>
                <FilaGrupo texto="fyo" columnas={meses.length + 1} />
                {FILAS_FYO.map((fila) => (
                  <tr key={fila.tipo}>
                    <th scope="row" className="sticky left-0 z-10 border-t border-ui-linea bg-ui-fondo p-3 text-left align-top font-semibold">
                      {fila.label}
                    </th>
                    {meses.map((m) => {
                      const piezas = todas.filter(
                        (p) => p.empresa === 'fyo' && p.eje === 'contenidos' && p.mes === m && p.tipo === fila.tipo && cuenta(p),
                      )
                      return (
                        <td key={m} className={celda(m)}>
                          {piezas.length === 0 ? (
                            <Vacio />
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {piezas.map((p) => (
                                <TarjetaFyo key={p.id} p={p} onAbrir={onAbrir} />
                              ))}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="sticky left-0 z-10 border-t border-ui-linea bg-ui-fondo p-3 text-left align-top font-semibold text-ui">
                    Contenido del mes
                  </th>
                  {meses.map((m) => (
                    <td key={m} className={celda(m)}>
                      <EstadoCelda todas={todas} mes={m} />
                    </td>
                  ))}
                </tr>
              </>
            )}
            {conAmauta && (
              <>
                <FilaGrupo texto="Amauta" columnas={meses.length + 1} marca="amauta" />
                <tr>
                  <th scope="row" className="sticky left-0 z-10 border-t border-ui-linea bg-ui-fondo p-3 text-left align-top font-semibold">
                    {CULTIVANDO}
                  </th>
                  {meses.map((m) => {
                    const piezas = todas.filter(
                      (p) => p.empresa === 'amauta' && p.eje === 'contenidos' && p.mes === m && cuenta(p),
                    )
                    return (
                      <td key={m} className={celda(m)}>
                        {piezas.length === 0 ? (
                          <Vacio />
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            {piezas.map((p) => (
                              <TarjetaAmauta key={p.id} p={p} onAbrir={onAbrir} />
                            ))}
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </Seccion>
  )
}

function FilaGrupo({ texto, columnas, marca = 'fyo' }: { texto: string; columnas: number; marca?: EmpresaId }) {
  const am = marca === 'amauta'
  return (
    <tr className={am ? 'bg-am-crema' : 'bg-ui-suave/60'}>
      <th
        colSpan={columnas}
        scope="colgroup"
        className={cn('border-t p-2.5 px-3 text-left', am ? 'border-am-linea text-am-tierra' : 'border-ui-linea text-ui')}
      >
        <span className="sticky left-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider">
          <span aria-hidden className={cn('size-2 rounded-full', am ? 'bg-am-tierra' : 'bg-ui')} />
          {texto}
        </span>
      </th>
    </tr>
  )
}

function EstadoCelda({ todas, mes }: { todas: Pieza[]; mes: string }) {
  const estado = estadoDelMes(todas, mes)
  if (estado.tipo === 'falta') {
    return (
      <span className="flex flex-col gap-1 text-[12px]">
        <span className="font-semibold text-error">Falta</span>
        <span className="text-ui-texto2">Le toca a {verticalSugerida(todas, mes)}</span>
      </span>
    )
  }
  const piezas = contenidosFyoDelMes(todas, mes)
  return (
    <span className="flex flex-col gap-1 text-[12px]">
      <span className={cn('inline-flex items-center gap-1 font-semibold', estado.tipo === 'ok' ? 'text-ok' : 'text-error')}>
        {estado.tipo === 'ok' && <Check aria-hidden className="size-3" />}
        {estado.tipo === 'ok' ? `${estado.cantidad} ${estado.cantidad === 1 ? 'contenido' : 'contenidos'}` : `Se pasa · ${estado.cantidad}`}
      </span>
      <span className="flex flex-wrap gap-1">
        {[...new Set(piezas.map((p) => p.vertical || 'Transversal'))].map((v) => (
          <span key={v} className="inline-flex items-center gap-1 text-[10.5px] font-medium text-ui-texto2">
            <span aria-hidden className={cn('size-1.5 rounded-full', PUNTO_VERTICAL[v])} />
            {v}
          </span>
        ))}
      </span>
    </span>
  )
}
