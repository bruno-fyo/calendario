import type { ReactNode } from 'react'

type Props = {
  id: string
  antes?: string
  clave: string
  resto?: string
  bajada?: ReactNode
  derecha?: ReactNode
  nivel?: 'h1' | 'h2'
  children?: ReactNode
}

export function Seccion({ id, antes = '', clave, resto = '', bajada, derecha, nivel = 'h2', children }: Props) {
  const Titulo = nivel
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="flex flex-col">
          <div className="acento" aria-hidden />
          <Titulo id={id} className="titulo-seccion">
            {antes}
            <strong>{clave}</strong>
            {resto}
          </Titulo>
          {bajada && <p className="mt-2 text-pretty text-sm leading-relaxed text-ui-texto2">{bajada}</p>}
        </div>
        {derecha}
      </div>
      {children}
    </section>
  )
}

export function EtiquetaEjemplo() {
  return (
    <span className="inline-flex h-4 shrink-0 items-center rounded-full border border-prod/30 bg-prod-bg px-1.5 text-[9.5px] font-semibold leading-none text-prod">
      Ejemplo
    </span>
  )
}
