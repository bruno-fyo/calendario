'use client'

import { useEffect, useRef, useState } from 'react'
import { guardarEstado } from '@/app/actions/estado'
import type { EstadoCalendario, EstadoInicial } from '@/lib/estado-tipos'
import type { Guardado } from './estado-guardado'

const ESPERA_MS = 800

/**
 * Guarda todo el estado unos instantes después de cada cambio, de a un guardado por vez.
 * Si otra persona guardó en el medio, deja de guardar y pide recargar (no pisa sus cambios).
 */
export function useGuardadoAutomatico(inicial: EstadoInicial, puedeGuardar: boolean, estado: EstadoCalendario) {
  const [estadoGuardado, setEstadoGuardado] = useState<Guardado>(inicial.persistente ? 'guardado' : 'sin-base')
  const [detalle, setDetalle] = useState<string | undefined>(inicial.error)
  const [huboCambios, setHuboCambios] = useState(false)
  const version = useRef(inicial.version)
  const ultimoGuardado = useRef(JSON.stringify(inicial.estado))
  const enCurso = useRef(false)
  const pendiente = useRef<EstadoCalendario | null>(null)
  const bloqueado = useRef(false)

  useEffect(() => {
    if (!inicial.persistente || !puedeGuardar || bloqueado.current) return
    const texto = JSON.stringify(estado)
    if (texto === ultimoGuardado.current) return
    setHuboCambios(true)

    async function guardar(doc: EstadoCalendario) {
      if (enCurso.current) {
        pendiente.current = doc
        return
      }
      enCurso.current = true
      setEstadoGuardado('guardando')
      const r = await guardarEstado(doc, version.current).catch(() => ({
        ok: false as const,
        motivo: 'error' as const,
        mensaje: 'Sin conexión',
      }))
      enCurso.current = false
      if (r.ok) {
        version.current = r.version
        ultimoGuardado.current = JSON.stringify(doc)
        setDetalle(undefined)
        setEstadoGuardado('guardado')
      } else if (r.motivo === 'conflicto') {
        bloqueado.current = true
        pendiente.current = null
        setDetalle(undefined)
        setEstadoGuardado('conflicto')
        return
      } else {
        setDetalle(`No se pudo guardar: ${r.mensaje}.`)
        setEstadoGuardado('error')
      }
      const siguiente = pendiente.current
      pendiente.current = null
      if (siguiente) void guardar(siguiente)
    }

    const t = setTimeout(() => void guardar(estado), ESPERA_MS)
    return () => clearTimeout(t)
  }, [estado, inicial.persistente, puedeGuardar])

  return {
    estado: estadoGuardado,
    detalle,
    // Sin base se avisa siempre; con base, recién después del primer cambio.
    visible: !inicial.persistente || huboCambios,
  }
}
