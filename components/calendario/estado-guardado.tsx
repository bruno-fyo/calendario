'use client'

export type Guardado = 'guardado' | 'guardando' | 'error' | 'conflicto' | 'sin-base'

const TEXTO: Record<Guardado, string> = {
  guardado: 'Cambios guardados',
  guardando: 'Guardando…',
  error: 'No se pudo guardar. Se reintenta con el próximo cambio.',
  conflicto: 'Otra persona guardó cambios. Recargá para ver la última versión.',
  'sin-base': 'Sin base de datos: los cambios no se guardan',
}

export function EstadoGuardado({ estado, detalle }: { estado: Guardado; detalle?: string }) {
  const alerta = estado === 'error' || estado === 'conflicto'
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-40 flex max-w-sm items-center gap-3 rounded-full border px-4 py-2 text-xs shadow-sm ${
        alerta ? 'border-error/30 bg-error-bg text-error' : 'border-ui-linea bg-ui-fondo text-ui-texto2'
      }`}
    >
      <span
        aria-hidden
        className={`size-2 shrink-0 rounded-full ${
          estado === 'guardado' ? 'bg-ok' : estado === 'guardando' ? 'animate-pulse bg-ui-marca' : alerta ? 'bg-error' : 'bg-ui-texto2'
        }`}
      />
      <span className="text-pretty">{detalle ?? TEXTO[estado]}</span>
      {estado === 'conflicto' && (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="font-semibold underline underline-offset-2"
        >
          Recargar
        </button>
      )}
    </div>
  )
}
