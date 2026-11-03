import type { CSSProperties } from 'react'
import { ArrowUpRight, FileText, Mail, Megaphone, Newspaper, type LucideIcon } from 'lucide-react'
import type { Pestana } from '@/lib/calendario'
import { NOMBRE_EMPRESA, type Eje, type EmpresaId, type Pieza } from '@/lib/piezas'

type Cuadrante = { eje: Eje; pestana: Pestana; label: string; icono: LucideIcon; color: string; texto: string }

const CUADRANTES: Cuadrante[] = [
  { eje: 'contenidos', pestana: 'contenidos', label: 'Contenidos', icono: FileText, color: 'var(--c-contenidos)', texto: 'var(--c-contenidos-tx)' },
  { eje: 'rrss', pestana: 'redes', label: 'Redes sociales', icono: Megaphone, color: 'var(--c-redes)', texto: 'var(--c-redes-tx)' },
  { eje: 'prensa', pestana: 'prensa', label: 'Prensa', icono: Newspaper, color: 'var(--c-prensa)', texto: 'var(--c-prensa-tx)' },
  { eje: 'mailing', pestana: 'mailing', label: 'Mailing', icono: Mail, color: 'var(--c-mailing)', texto: 'var(--c-mailing-tx)' },
]

const COLOR_EMPRESA: Record<EmpresaId, string> = { fyo: 'var(--fyo)', amauta: 'var(--am-tierra)' }

type Props = {
  piezas: Pieza[]
  empresas: EmpresaId[]
  onIrA: (p: Pestana) => void
}

export function Cuadrantes({ piezas, empresas, onIrA }: Props) {
  const conjunta = empresas.length > 1

  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {CUADRANTES.map((c) => {
        const delEje = piezas.filter((p) => p.eje === c.eje)
        const porEmpresa = empresas.map((e) => ({ e, n: delEje.filter((p) => p.empresa === e).length }))
        const Icono = c.icono
        return (
          <li key={c.eje}>
            <button
              type="button"
              onClick={() => onIrA(c.pestana)}
              style={{ '--c': c.color, '--c-tx': c.texto } as CSSProperties}
              className="group flex h-full w-full flex-col gap-4 rounded-[14px] border border-ui-linea bg-ui-fondo p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--c)] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c)] md:p-5"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--c)] text-[var(--c-tx)] transition-transform duration-200 group-hover:scale-105"
                  >
                    <Icono className="size-[18px]" />
                  </span>
                  <span className="rotulo-grupo text-ui-texto">{c.label}</span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-ui-texto2 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                />
              </span>

              <span className="flex items-baseline gap-2">
                <span className="text-[40px] font-bold leading-none tracking-tight text-ui-texto">{delEje.length}</span>
                <span className="text-[13px] font-medium text-ui-texto2">{delEje.length === 1 ? 'pieza' : 'piezas'}</span>
              </span>

              {conjunta ? (
                <span className="mt-auto flex flex-col gap-2">
                  <span aria-hidden className="flex h-1.5 w-full overflow-hidden rounded-full bg-ui-suave">
                    {delEje.length > 0 &&
                      porEmpresa.map(({ e, n }) =>
                        n > 0 ? (
                          <span
                            key={e}
                            className="h-full first:rounded-l-full last:rounded-r-full"
                            style={{ width: `${(n / delEje.length) * 100}%`, background: COLOR_EMPRESA[e] }}
                          />
                        ) : null,
                      )}
                  </span>
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ui-texto2">
                    {porEmpresa.map(({ e, n }) => (
                      <span key={e} className="flex items-center gap-1.5">
                        <span aria-hidden className="size-2 rounded-full" style={{ background: COLOR_EMPRESA[e] }} />
                        {NOMBRE_EMPRESA[e]}
                        <strong className="font-bold text-ui-texto">{n}</strong>
                      </span>
                    ))}
                  </span>
                </span>
              ) : (
                <span aria-hidden className="mt-auto h-1 w-8 rounded-full bg-[var(--c)] transition-all duration-300 group-hover:w-14" />
              )}
              <span className="sr-only">{`Ir a ${c.label}`}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
