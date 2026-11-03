/* eslint-disable @next/next/no-img-element */
import type { Empresa } from '@/lib/calendario'

export function LogoFyo({ alto = 34 }: { alto?: number }) {
  return <img src="/images/logo_fyo_blanco.png" alt="fyo" style={{ height: alto }} className="w-auto" />
}

export function LogoAmauta({ alto = 22 }: { alto?: number }) {
  return <img src="/images/logo_amauta_blanco.png" alt="Amauta" style={{ height: alto }} className="w-auto" />
}

const LOGO_TINTA = {
  fyo: { src: '/images/logo_fyo_blanco.png', ratio: 1200 / 566, nombre: 'fyo' },
  amauta: { src: '/images/logo_amauta_blanco.png', ratio: 1000 / 167, nombre: 'Amauta' },
}

/** Logo en el color del texto actual (los archivos son blancos; se usan como máscara). */
export function LogoTinta({ empresa, alto }: { empresa: 'fyo' | 'amauta'; alto: number }) {
  const l = LOGO_TINTA[empresa]
  return (
    <span
      role="img"
      aria-label={l.nombre}
      className="inline-block shrink-0 bg-current"
      style={{
        height: alto,
        width: alto * l.ratio,
        maskImage: `url(${l.src})`,
        WebkitMaskImage: `url(${l.src})`,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }}
    />
  )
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
