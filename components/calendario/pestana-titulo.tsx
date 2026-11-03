import { etiquetaLarga, type Empresa, type Pestana } from '@/lib/calendario'

type Titulo = { clave: string; resto: string }

function tituloDe(pestana: Pestana, mes: string): Titulo {
  const largo = etiquetaLarga(mes)
  switch (pestana) {
    case 'resumen':
      return { clave: largo.charAt(0).toUpperCase() + largo.slice(1), resto: '' }
    case 'contenidos':
      return { clave: 'Contenidos', resto: ` de ${largo}` }
    case 'redes':
      return { clave: 'Redes sociales', resto: ` · ${largo}` }
    case 'prensa':
      return { clave: 'Prensa', resto: ` · ${largo}` }
    case 'mailing':
      return { clave: 'Mailing a clientes', resto: ` · ${largo}` }
  }
}

export function PestanaTitulo({ pestana, mes, empresa }: { pestana: Pestana; mes: string; empresa: Empresa }) {
  const { clave, resto } = tituloDe(pestana, mes)
  const esAmauta = empresa === 'amauta'

  return (
    <section aria-labelledby="titulo-pestana" className="mx-auto max-w-[1320px] px-[var(--margen)] pt-10">
      <div className="acento" aria-hidden />
      <h1
        id="titulo-pestana"
        className={
          esAmauta
            ? 'text-balance font-titulo text-[clamp(22px,2.6vw,28px)] font-light leading-[1.15]'
            : 'text-balance font-titulo text-[clamp(22px,2.6vw,28px)] font-bold leading-[1.15]'
        }
      >
        {esAmauta ? (
          <>
            <span className="font-bold">{clave}</span>
            {resto}
          </>
        ) : (
          `${clave}${resto}`
        )}
      </h1>
    </section>
  )
}
