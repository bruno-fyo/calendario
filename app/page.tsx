import { Suspense } from 'react'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { CalendarioApp } from '@/components/calendario/calendario-app'
import { diaDeHoy } from '@/lib/calendario'
import { usuarioActual } from '@/lib/sesion'
import { modoPrueba } from '@/lib/sesion-firma'
import { leerEstado } from '@/lib/estado'

export default async function Page() {
  await connection()
  const hoy = diaDeHoy()
  const prueba = modoPrueba()
  const usuario = await usuarioActual()
  if (!prueba && !usuario) redirect('/login')
  const inicial = await leerEstado()

  return (
    <Suspense>
      <CalendarioApp
        hoy={hoy}
        mesActual={hoy.slice(0, 7)}
        usuario={usuario}
        modoPrueba={prueba}
        inicial={inicial}
      />
    </Suspense>
  )
}
