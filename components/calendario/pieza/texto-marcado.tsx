import { RE_MARCADOR } from '@/lib/ficha'

/** Resalta en amarillo los [Completar: …], [DATO A CONFIRMAR: …] y [CITA A VALIDAR …]. */
export function TextoMarcado({ texto }: { texto: string }) {
  const partes = texto.split(RE_MARCADOR)
  return (
    <>
      {partes.map((parte, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-[3px] bg-marcador px-0.5 text-carbon">
            {parte}
          </mark>
        ) : (
          parte
        ),
      )}
    </>
  )
}
