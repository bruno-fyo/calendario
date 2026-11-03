import { Suspense } from 'react'
import { connection } from 'next/server'
import { CalendarioApp } from '@/components/calendario/calendario-app'
import { mesDeHoy } from '@/lib/calendario'

export default async function Page() {
  await connection()
  const mesActual = mesDeHoy()

  return (
    <Suspense>
      <CalendarioApp mesActual={mesActual} />
    </Suspense>
  )
}
