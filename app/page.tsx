import { Suspense } from 'react'
import { CalendarioApp } from '@/components/calendario/calendario-app'

export default function Page() {
  return (
    <Suspense>
      <CalendarioApp />
    </Suspense>
  )
}
