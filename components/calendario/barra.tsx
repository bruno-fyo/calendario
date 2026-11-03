'use client'

import { Bell, Plus, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EMPRESAS, PESTANAS, type Empresa, type Pestana, type Rol } from '@/lib/calendario'

type Props = {
  pestana: Pestana
  empresa: Empresa
  rol: Rol
  onCambiarPestana: (p: Pestana) => void
  onCambiarEmpresa: (e: Empresa) => void
  onAgregar: () => void
  onAvisos: () => void
  onCargarMes: () => void
}

export function Barra({
  pestana,
  empresa,
  rol,
  onCambiarPestana,
  onCambiarEmpresa,
  onAgregar,
  onAvisos,
  onCargarMes,
}: Props) {
  const esEditor = rol === 'editor'

  return (
    <div className="sticky top-0 z-30 border-b border-ui-linea bg-ui-fondo/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1320px] flex-col px-[var(--margen)] lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <nav aria-label="Secciones" className="sin-scrollbar -mx-[var(--margen)] overflow-x-auto px-[var(--margen)] lg:mx-0 lg:px-0">
          <ul className="flex" role="tablist">
            {PESTANAS.map((p) => {
              const activa = p.id === pestana
              return (
                <li key={p.id} className="shrink-0">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activa}
                    onClick={() => onCambiarPestana(p.id)}
                    className={cn(
                      'flex h-[52px] items-center border-b-[3px] px-3 text-sm transition-all duration-200',
                      activa
                        ? 'border-ui-marca font-bold text-ui-texto'
                        : 'border-transparent font-medium text-ui-texto2 hover:border-ui-linea hover:text-ui-texto',
                    )}
                  >
                    {p.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex flex-wrap items-center gap-2 py-2.5 lg:flex-nowrap lg:py-0">
          <div role="radiogroup" aria-label="Empresa" className="flex rounded-full bg-ui-suave p-1">
            {EMPRESAS.map((e) => {
              const activa = e.id === empresa
              return (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={activa}
                  onClick={() => onCambiarEmpresa(e.id)}
                  className={cn(
                    'h-7 rounded-full px-3.5 text-[13px] transition-all duration-200',
                    activa
                      ? 'bg-ui-fondo font-bold text-ui-texto shadow-sm'
                      : 'font-medium text-ui-texto2 hover:bg-ui-fondo/60 hover:text-ui-texto',
                  )}
                >
                  {e.label}
                </button>
              )
            })}
          </div>

          <span
            className={cn(
              'flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold',
              esEditor ? 'bg-ok-bg text-ok' : 'bg-plan-bg text-plan',
            )}
          >
            <span aria-hidden className={cn('size-1.5 rounded-full', esEditor ? 'bg-ok' : 'bg-plan')} />
            {esEditor ? 'Edición' : 'Solo lectura'}
          </span>

          {esEditor && (
            <>
              <button
                type="button"
                onClick={onAvisos}
                className="flex h-9 items-center gap-2 rounded-full border border-ui-linea bg-ui-fondo px-4 text-[13px] font-medium text-ui-texto transition-all duration-200 hover:border-ui-texto2/50 hover:bg-ui-suave [&_svg]:transition-transform hover:[&_svg]:-rotate-12"
              >
                <Bell className="size-4" aria-hidden />
                Avisos
              </button>
              <button
                type="button"
                onClick={onCargarMes}
                className="flex h-9 items-center gap-2 rounded-full border border-ui-linea bg-ui-fondo px-4 text-[13px] font-medium text-ui-texto transition-all duration-200 hover:border-ui-texto2/50 hover:bg-ui-suave [&_svg]:transition-transform hover:[&_svg]:-translate-y-0.5"
              >
                <Upload className="size-4" aria-hidden />
                Cargar el mes
              </button>
              <button
                type="button"
                onClick={onAgregar}
                className="flex h-9 items-center gap-2 rounded-full bg-ui px-4 text-[13px] font-semibold text-blanco shadow-sm transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:brightness-110 [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:rotate-90"
              >
                <Plus className="size-4" aria-hidden />
                Agregar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
