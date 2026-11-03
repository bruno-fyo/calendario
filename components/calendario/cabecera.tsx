'use client'

import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { etiquetaCorta, etiquetaLarga, type Empresa } from '@/lib/calendario'
import { Logos } from './logos'

type Props = {
  empresa: Empresa
  meses: string[]
  mes: string
  mesActual: string
  onCambiarMes: (mes: string) => void
}

export function Cabecera({ empresa, meses, mes, mesActual, onCambiarMes }: Props) {
  const indice = meses.indexOf(mes)
  const hayMesActual = meses.includes(mesActual)
  const chipsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chip = chipsRef.current?.querySelector<HTMLElement>('[aria-current="true"]')
    chip?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }, [mes])

  return (
    <header className="fondo-cabecera text-blanco">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-[clamp(22px,2.6vw,32px)] px-[var(--margen)] pt-[clamp(26px,3.4vw,40px)] pb-[clamp(22px,3vw,34px)]">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Logos empresa={empresa} />
          <p className="rounded-lg border-[1.5px] border-rotulo px-4 py-[7px] text-xs font-semibold uppercase tracking-[0.12em]">
            {empresa === 'todas' ? 'Calendario general de comunicación' : 'Calendario de comunicación'}
          </p>
        </div>

        <nav aria-label="Meses del año fiscal" className="flex items-center gap-3">
          <div ref={chipsRef} className="sin-scrollbar -mx-1 flex flex-1 gap-2 overflow-x-auto px-1 py-0.5">
            {meses.map((m) => {
              const activo = m === mes
              return (
                <button
                  key={m}
                  type="button"
                  aria-current={activo ? 'true' : undefined}
                  aria-label={`${etiquetaLarga(m)}${m === mesActual ? ' (mes actual)' : ''}`}
                  onClick={() => onCambiarMes(m)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] leading-5 transition-all duration-200',
                    activo
                      ? 'border-blanco bg-blanco font-semibold text-carbon shadow-sm'
                      : 'border-blanco/30 font-medium text-blanco hover:-translate-y-px hover:border-blanco/70 hover:bg-blanco/10',
                  )}
                >
                  {m === mesActual && <span aria-hidden className="size-1.5 rounded-full bg-rotulo" />}
                  {etiquetaCorta(m)}
                </button>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hayMesActual && mes !== mesActual && (
              <button
                type="button"
                onClick={() => onCambiarMes(mesActual)}
                className="hidden rounded-full border border-blanco/30 px-4 py-2 text-[13px] font-medium leading-5 transition-all duration-200 hover:border-blanco/70 hover:bg-blanco/10 sm:block"
              >
                Mes actual
              </button>
            )}
            <button
              type="button"
              aria-label="Mes anterior"
              disabled={indice <= 0}
              onClick={() => onCambiarMes(meses[indice - 1])}
              className="flex size-10 items-center justify-center rounded-full border border-blanco/30 transition-all duration-200 hover:border-blanco/70 hover:bg-blanco/10 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Mes siguiente"
              disabled={indice >= meses.length - 1}
              onClick={() => onCambiarMes(meses[indice + 1])}
              className="flex size-10 items-center justify-center rounded-full border border-blanco/30 transition-all duration-200 hover:border-blanco/70 hover:bg-blanco/10 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
