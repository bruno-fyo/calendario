/* eslint-disable @next/next/no-img-element */
import type { Empresa } from '@/lib/calendario'

export function LogoFyo({ alto = 34 }: { alto?: number }) {
  return <img src="/images/logo_fyo_blanco.png" alt="fyo" style={{ height: alto }} className="w-auto" />
}

export function LogoAmauta({ alto = 22 }: { alto?: number }) {
  return <img src="/images/logo_amauta_blanco.png" alt="Amauta" style={{ height: alto }} className="w-auto" />
}

export function Logos({ empresa }: { empresa: Empresa }) {
  if (empresa === 'fyo') return <LogoFyo />
  if (empresa === 'amauta') return <LogoAmauta />
  return (
    <div className="flex items-center gap-4">
      <LogoFyo />
      <span aria-hidden className="h-7 w-px bg-blanco/40" />
      <LogoAmauta alto={16} />
    </div>
  )
}
