import { bibliotecaPorTipo, PLURAL_TIPO } from '@/lib/contenidos'
import { Seccion } from '../resumen/seccion'

export function Biblioteca() {
  const grupos = bibliotecaPorTipo()
  return (
    <Seccion
      id="biblioteca"
      antes="Biblioteca "
      clave="existente"
      bajada="Contenidos que fyo ya tiene publicados. Sirven para no duplicar temas al planificar."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {grupos.map((g) => (
          <section key={g.tipo} aria-label={PLURAL_TIPO[g.tipo] ?? g.tipo} className="flex flex-col gap-3 rounded-[14px] bg-ui-suave p-4">
            <h3 className="rotulo-grupo flex items-center gap-2 text-ui">
              {PLURAL_TIPO[g.tipo] ?? g.tipo}
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ui-fondo px-1.5 text-[11px] text-ui-texto">
                {g.items.length}
              </span>
            </h3>
            <ul className="flex flex-col gap-1.5">
              {g.items.map((b) => (
                <li key={b.id} className="flex flex-col rounded-[8px] bg-ui-fondo px-3 py-2">
                  <span className="text-[13px] font-medium">{b.titulo}</span>
                  <span className="text-[11.5px] text-ui-texto2">{b.tematicas.join(' · ')}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Seccion>
  )
}
