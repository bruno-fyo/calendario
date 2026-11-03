import { Suspense } from 'react'
import { connection } from 'next/server'
import { CalendarioApp } from '@/components/calendario/calendario-app'
import { diaDeHoy } from '@/lib/calendario'

export default async function Page() {
  await connection()
  const hoy = diaDeHoy()

  return (
    <Suspense>
      <CalendarioApp hoy={hoy} mesActual={hoy.slice(0, 7)} />
    </Suspense>
  )
}
