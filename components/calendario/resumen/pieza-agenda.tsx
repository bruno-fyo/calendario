import { Check, Newspaper } from 'lucide-react'
import { cn } from '@/lib/utils'
import { metaPieza, NOMBRE_EMPRESA, type Pieza } from '@/lib/piezas'
import { EtiquetaEjemplo } from './seccion'

function PuntoEje({ pieza }: { pieza: Pieza }) {
  const am = pieza.empresa === 'amauta'
  const clase =
    pieza.eje_com === 'Branding'
      ? am
        ? 'bg-am-tierra'
        : 'bg-petroleo'
      : pieza.eje_com === 'Experiencia del cliente'
        ? am
          ? 'bg-am-verde'
          : 'bg-fyo-acento'
        : pieza.eje_com === 'Experiencia del colaborador'
          ? am
            ? 'border-[1.5px] border-am-tierra'
            : 'border-[1.5px] border-fyo'
          : am
            ? 'bg-am-texto2'
            : 'bg-fyo'
  return <span aria-hidden title={pieza.eje_com} className={cn('size-1.5 shrink-0 rounded-full', clase)} />
}

export function PiezaAgenda({ pieza, onAbrir }: { pieza: Pieza; onAbrir: (p: Pieza) => void }) {
  const am = pieza.empresa === 'amauta'
  const prensa = pieza.eje === 'prensa'
  const publicada = pieza.estado === 'Publicado'

  return (
    <li>
      <button
        type="button"
        onClick={() => onAbrir(pieza)}
        className={cn(
          'flex w-full flex-col gap-0.5 rounded-md border border-l-[3px] px-2 py-1.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-ui-texto2/30 hover:shadow-md',
          prensa ? 'border-ui-linea bg-blanco' : am ? 'border-am-linea bg-am-crema' : 'border-niebla bg-niebla',
          prensa ? (am ? 'border-l-am-tierra/45' : 'border-l-petroleo') : am ? 'border-l-am-tierra' : 'border-l-fyo',
          am ? 'text-am-tierra' : 'text-carbon',
        )}
      >
      <span className="sr-only">{`${NOMBRE_EMPRESA[pieza.empresa]} · ${prensa ? 'Prensa' : 'Redes'}${pieza.eje_com ? ` · ${pieza.eje_com}` : ''}: `}</span>
      <span className={cn('flex min-w-0 items-center gap-1 text-[10.5px] leading-tight', am ? 'text-am-texto2' : 'text-gris')}>
        {prensa ? <Newspaper aria-hidden className="size-3 shrink-0" /> : <PuntoEje pieza={pieza} />}
        <span className="truncate">{metaPieza(pieza)}</span>
        {pieza.es_ejemplo && <EtiquetaEjemplo />}
      </span>
      <span className="text-pretty text-[11.5px] font-semibold leading-snug">{pieza.tema || 'A definir'}</span>
      {publicada && (
        <span className="mt-0.5 inline-flex w-fit items-center gap-1 rounded-full bg-ok-bg px-1.5 py-px text-[10px] font-semibold text-ok">
          <Check aria-hidden className="size-3" strokeWidth={3} />
          Publicada
        </span>
      )}
      </button>
    </li>
  )
}
