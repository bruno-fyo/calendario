import type { Empresa } from '@/lib/calendario'
import { LogoAmauta, LogoFyo } from './logos'

export function Pie({ empresa }: { empresa: Empresa }) {
  const esAmauta = empresa === 'amauta'

  return (
    <footer className="fondo-cabecera mt-20 text-blanco">
      <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-4 px-[var(--margen)] py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        {esAmauta ? <LogoAmauta alto={18} /> : <LogoFyo alto={26} />}

        {esAmauta ? (
          <p className="text-sm tracking-wide">
            Evolucionando <span className="font-bold text-am-verde">la agricultura</span>
          </p>
        ) : (
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-fyo-acento">Potenciamos tu valor</p>
        )}

        <p className="text-[13px] text-blanco/85">
          {esAmauta ? 'amauta.ag' : 'fyo.com'} · Rosario, Santa Fe
        </p>
      </div>
    </footer>
  )
}
