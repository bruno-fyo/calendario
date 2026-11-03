import { etiquetaLarga, type Rol } from '@/lib/calendario'
import { fechaLarga } from '@/lib/ficha'
import { mailDelPosteo, mailDesdePosteo, posteosLinkedIn } from '@/lib/mailing'
import { NOMBRE_EMPRESA, type EmpresaId, type Pieza } from '@/lib/piezas'
import { Seccion } from '../resumen/seccion'

type Props = {
  todas: Pieza[]
  empresas: EmpresaId[]
  mes: string
  rol: Rol
  onAbrir: (p: Pieza) => void
  onNuevoMail: (p: Pieza) => void
}

export function LinkedInParaMail({ todas, empresas, mes, rol, onAbrir, onNuevoMail }: Props) {
  const posteos = posteosLinkedIn(todas, mes, empresas)

  return (
    <Seccion
      id="linkedin-mail"
      antes="LinkedIn "
      clave="para reutilizar en mail"
      bajada={
        <span className="block max-w-[600px]">
          Posteos de LinkedIn de {etiquetaLarga(mes)} que pueden pasar a un mail de contenido destacado o sumarse al
          newsletter.
        </span>
      }
    >
      {posteos.length === 0 ? (
        <p className="text-sm text-ui-texto2">No hay posteos de LinkedIn este mes.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {posteos.map((p) => {
            const mail = mailDelPosteo(todas, p)
            return (
              <li key={p.id} className="flex items-center justify-between gap-4 rounded-[10px] border border-transparent bg-ui-suave px-3 py-2.5 transition-all duration-200 hover:border-ui-linea hover:shadow-sm">
                <button type="button" onClick={() => onAbrir(p)} className="group flex min-w-0 flex-col text-left">
                  <span className="text-xs text-ui-texto2">
                    {[NOMBRE_EMPRESA[p.empresa], fechaLarga(p.fecha), p.eje_com].filter(Boolean).join(' · ')}
                  </span>
                  <span className="text-pretty text-sm font-medium underline-offset-2 group-hover:underline">{p.tema || 'Publicación sin título'}</span>
                </button>
                {mail ? (
                  <button
                    type="button"
                    onClick={() => onAbrir(mail)}
                    className="shrink-0 text-[12.5px] font-semibold text-ok hover:underline"
                  >
                    {'✓ Ya está en un mail'}
                  </button>
                ) : (
                  rol === 'editor' && (
                    <button
                      type="button"
                      onClick={() => onNuevoMail(mailDesdePosteo(p))}
                      className="inline-flex h-8 shrink-0 items-center rounded-full border border-ui-texto/40 bg-ui-fondo px-3 text-[12.5px] font-medium transition-all duration-200 hover:bg-ui-suave"
                    >
                      Usar en un mail
                    </button>
                  )
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Seccion>
  )
}
