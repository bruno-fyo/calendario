import { Suspense } from 'react'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { CalendarioApp } from '@/components/calendario/calendario-app'
import { diaDeHoy } from '@/lib/calendario'
import { usuarioActual } from '@/lib/sesion'
import { modoPrueba } from '@/lib/sesion-firma'

export default async function Page() {
  await connection()
  const hoy = diaDeHoy()
  const prueba = modoPrueba()
  const usuario = await usuarioActual()
  if (!prueba && !usuario) redirect('/login')

  return (
    <Suspense>
      <CalendarioApp hoy={hoy} mesActual={hoy.slice(0, 7)} usuario={usuario} modoPrueba={prueba} />
    </Suspense>
  )
}
