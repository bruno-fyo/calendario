import { cn } from '@/lib/utils'
import { diaCorto, nombreDia, type Pieza } from '@/lib/piezas'

export const TODOS = 'todos'

type Props = {
  etiqueta: string
  opciones: string[]
  valor: string
  textoTodos: string
  onCambiar: (v: string) => void
}

export function FiltroChips({ etiqueta, opciones, valor, textoTodos, onCambiar }: Props) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[13px] text-ui-texto2">{etiqueta}</span>
      {[TODOS, ...opciones].map((o) => {
        const activo = valor === o
        return (
          <button
            key={o}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(o)}
            className={cn(
              'inline-flex h-8 items-center rounded-full border px-3.5 text-[13px] transition-all duration-200',
              activo
                ? 'border-ui-marca bg-ui-marca font-semibold text-ui-marca-tx shadow-sm'
                : 'border-ui-linea font-medium text-ui-texto hover:border-ui-texto2/50 hover:bg-ui-suave',
            )}
          >
            {o === TODOS ? textoTodos : o}
          </button>
        )
      })}
    </div>
  )
}

export function fechaDePieza(p: Pieza): string {
  if (!p.fecha) return 'Sin fecha'
  if (p.fecha_fin) return `del ${diaCorto(p.fecha)} al ${diaCorto(p.fecha_fin)}`
  return `${nombreDia(p.fecha)} ${diaCorto(p.fecha)}`
}

export function porFecha(a: Pieza, b: Pieza): number {
  return (a.fecha ?? '9999').localeCompare(b.fecha ?? '9999')
}
