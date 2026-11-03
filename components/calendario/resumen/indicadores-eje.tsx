import { cn } from '@/lib/utils'
import { indicadoresDe, plural, type EmpresaId, type Indicadores, type Pieza } from '@/lib/piezas'
import { Seccion } from './seccion'

const COLOR_EJE: Record<EmpresaId, Record<string, string>> = {
  fyo: {
    Branding: 'var(--fyo)',
    'Experiencia del cliente': 'var(--petroleo)',
    'Experiencia del colaborador': 'var(--fyo-acento)',
    'Conocedores de mercado': 'var(--noche)',
  },
  amauta: {
    Branding: 'var(--am-tierra)',
    'Experiencia del cliente': 'var(--am-verde)',
    'Experiencia del colaborador': '#a0604a',
    Producto: 'var(--am-texto2)',
  },
}

export function IndicadoresEje({ todas, mes, empresas }: { todas: Pieza[]; mes: string; empresas: EmpresaId[] }) {
  const lista = empresas.map((e) => indicadoresDe(todas, e, mes))

  return (
    <Seccion
      id="indicadores-eje"
      clave="Indicadores"
      resto=" por eje"
      bajada="Cuántas piezas salen por eje de comunicación este mes (redes en color pleno, prensa en tono claro) y cuántas van en el año fiscal, desde octubre."
    >
      <div className={cn('grid gap-4', lista.length > 1 && 'lg:grid-cols-2')}>
        {lista.map((ind) => (
          <PanelEmpresa key={ind.empresa} ind={ind} />
        ))}
      </div>
    </Seccion>
  )
}

function PanelEmpresa({ ind }: { ind: Indicadores }) {
  const am = ind.empresa === 'amauta'
  const maximo = Math.max(1, ...ind.ejes.map((e) => e.redes + e.prensa))
  const { totales } = ind

  return (
    <article
      aria-label={`Indicadores de ${am ? 'Amauta' : 'fyo'}`}
      className={cn('flex flex-col gap-5 rounded-[14px] p-5', am ? 'bg-am-suave text-am-tierra' : 'bg-niebla text-carbon')}
      style={{ fontFamily: am ? 'var(--f-am)' : 'var(--f-fyo)' }}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className={cn('text-lg font-bold', am ? 'uppercase tracking-[0.12em]' : 'text-fyo')}>{am ? 'Amauta' : 'fyo'}</h3>
        <p className={cn('text-[12.5px]', am ? 'text-am-texto2' : 'text-gris')}>
          {`${totales.redes} en redes · ${totales.prensa} en prensa · ${plural(totales.mails, 'mail')} · ${plural(totales.contenidos, 'contenido')}`}
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <h4 className="rotulo-grupo">Por eje de comunicación</h4>
        <ul className="flex flex-col gap-3">
          {ind.ejes.map((e) => {
            const color = COLOR_EJE[ind.empresa][e.eje]
            const total = e.redes + e.prensa
            const detalle = [
              e.redes > 0 || e.prensa === 0 ? plural(e.redes, 'red', 'redes') : null,
              e.prensa > 0 ? `${e.prensa} prensa` : null,
            ]
              .filter(Boolean)
              .join(' + ')
            return (
              <li key={e.eje} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[10.5rem_minmax(0,1fr)_auto]">
                <span className="col-span-2 text-[13px] font-medium sm:col-span-1">{e.eje}</span>
                <span
                  className="flex h-2.5 overflow-hidden rounded-full bg-blanco/70"
                  role="img"
                  aria-label={`${e.redes} en redes, ${e.prensa} en prensa`}
                >
                  <span className="h-full" style={{ width: `${(e.redes / maximo) * 100}%`, background: color }} />
                  <span className="h-full opacity-40" style={{ width: `${(e.prensa / maximo) * 100}%`, background: color }} />
                </span>
                <span className="flex items-baseline gap-2 whitespace-nowrap text-[12.5px]">
                  <strong className="text-sm font-bold">{total}</strong>
                  <span className={am ? 'text-am-texto2' : 'text-gris'}>{`${detalle} · ${e.anio} en el año`}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="rotulo-grupo">Redes · por tipo de pieza</h4>
        {ind.tipos.length === 0 ? (
          <p className={cn('text-[13px]', am ? 'text-am-texto2' : 'text-gris')}>Sin publicaciones en redes este mes.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {ind.tipos.map((t) => (
              <li key={t.tipo} className="flex items-center gap-1.5 rounded-full bg-blanco px-3 py-1 text-[13px]">
                {t.tipo}
                <strong className="font-bold">{t.cantidad}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h4 className="rotulo-grupo">Resultados de formatos</h4>
        {ind.resultados.length === 0 ? (
          <p className={cn('text-pretty text-[13px] leading-relaxed', am ? 'text-am-texto2' : 'text-gris')}>
            Todavía no hay publicaciones con métricas cargadas. Cuando se carguen los resultados, acá se ve el promedio de
            interacciones por tipo de pieza.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5 text-[13px]">
            {ind.resultados.map((r) => (
              <li key={r.tipo} className="flex justify-between gap-3">
                <span>{r.tipo}</span>
                <span>
                  <strong className="font-bold">{r.promedio}</strong>
                  <span className={am ? 'text-am-texto2' : 'text-gris'}>{` interacciones promedio · ${plural(r.publicaciones, 'publicación', 'publicaciones')}`}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
