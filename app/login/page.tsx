import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LogoTinta } from '@/components/calendario/logos'
import { usuarioActual } from '@/lib/sesion'
import { claveConfigurada, destinoSeguro, loginConfigurado, modoPrueba } from '@/lib/sesion-firma'
import { LoginClave } from '@/components/calendario/login-clave'
import { microsoftViaSupabase } from '@/lib/login-supabase'

export const metadata: Metadata = { title: 'Ingresar · Calendario general fyo & Amauta' }

const ERRORES: Record<string, string> = {
  'no-equipo': 'Tu cuenta no está en el equipo de Marketing. Pedile a un editor que te sume.',
  cancelado: 'Se canceló el ingreso con Microsoft.',
  vencido: 'El ingreso tardó demasiado. Probá de nuevo.',
  microsoft: 'Microsoft no pudo validar tu cuenta. Probá de nuevo.',
  config: 'Falta configurar el ingreso con Microsoft en el proyecto.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const { error, next } = await searchParams
  if (modoPrueba() || (await usuarioActual())) redirect(destinoSeguro(next))

  const configurado = loginConfigurado() || (await microsoftViaSupabase())
  const conClave = claveConfigurada()
  const mensaje = error ? ERRORES[error] : !configurado && !conClave ? ERRORES.config : undefined
  const href = `/auth/microsoft${next ? `?next=${encodeURIComponent(destinoSeguro(next))}` : ''}`

  return (
    <main data-emp="fyo" className="flex min-h-dvh items-center justify-center bg-ui-fondo px-6 font-sans text-ui-texto">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex items-center gap-4">
          <LogoTinta empresa="fyo" alto={30} />
          <span aria-hidden className="h-6 w-px bg-ui-linea" />
          <LogoTinta empresa="amauta" alto={20} />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-titulo text-3xl font-bold text-balance">Calendario general</h1>
          <p className="text-sm leading-relaxed text-ui-texto2 text-pretty">
            Contenidos, redes, prensa y mailing del equipo de Marketing. Ingresá con tu cuenta de fyo o Amauta.
          </p>
        </div>

        {mensaje && (
          <p role="alert" className="rounded-lg bg-error-bg px-4 py-3 text-sm font-medium text-error">
            {mensaje}
          </p>
        )}

        {configurado && (
          <a
            href={href}
            className="flex h-11 items-center justify-center gap-3 rounded-full bg-ui-marca px-6 text-sm font-semibold text-blanco transition-all duration-200 hover:brightness-110 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-marca active:scale-[0.98]"
          >
            <svg aria-hidden viewBox="0 0 21 21" className="size-4">
              <rect x="1" y="1" width="9" height="9" fill="#f25022" />
              <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
              <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
              <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
            </svg>
            Ingresar con Microsoft
          </a>
        )}

        {configurado && conClave && (
          <div className="flex items-center gap-3 text-xs text-ui-texto2">
            <span aria-hidden className="h-px flex-1 bg-ui-linea" />o con contraseña
            <span aria-hidden className="h-px flex-1 bg-ui-linea" />
          </div>
        )}

        {conClave && <LoginClave next={next ? destinoSeguro(next) : undefined} />}
      </div>
    </main>
  )
}
