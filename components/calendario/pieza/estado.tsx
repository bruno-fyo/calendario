import { cn } from '@/lib/utils'

const CLASE_ESTADO: Record<string, string> = {
  Publicado: 'bg-ok-bg text-ok',
  'En producción': 'bg-prod-bg text-prod',
  Descartado: 'bg-error-bg text-error',
}

export function EstadoPieza({ estado }: { estado?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-full px-2 text-[11.5px] font-semibold',
        CLASE_ESTADO[estado ?? ''] ?? 'bg-plan-bg text-plan',
      )}
    >
      {estado || 'A definir'}
    </span>
  )
}

export function ADefinir() {
  return <span className="italic text-ui-texto2">A definir</span>
}
