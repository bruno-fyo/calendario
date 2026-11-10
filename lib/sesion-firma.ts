import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const COOKIE_SESION = 'cal_sesion'
export const COOKIE_PKCE = 'cal_pkce'

/** Tenant para el login. Si Amauta está en otro tenant, AZURE_LOGIN_TENANT=organizations. */
export function tenantLogin(): string {
  return process.env.AZURE_LOGIN_TENANT || process.env.AZURE_TENANT_ID!
}
export const DURACION_SESION_S = 60 * 60 * 12

/** Sin AUTH_SECRET, firma con una clave derivada de la service role de Supabase (también secreta y solo del servidor). */
function secreto(): string | undefined {
  const s = process.env.AUTH_SECRET
  if (s && s.length >= 32) return s
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY
  return base ? createHash('sha256').update(`calendario-sesion:${base}`).digest('base64url') : undefined
}

export function loginConfigurado(): boolean {
  const { AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET } = process.env
  return Boolean(AZURE_TENANT_ID && AZURE_CLIENT_ID && AZURE_CLIENT_SECRET && secreto())
}

/** Ingreso temporal con contraseña (una para editores y otra para lectores) mientras no esté Microsoft. */
export function claveConfigurada(): boolean {
  return Boolean(process.env.CALENDARIO_CLAVE_EDITORES && process.env.CALENDARIO_CLAVE_LECTORES && secreto())
}

export function claveCorrecta(recibida: string, editor: boolean): boolean {
  const esperada = editor ? process.env.CALENDARIO_CLAVE_EDITORES : process.env.CALENDARIO_CLAVE_LECTORES
  if (!esperada) return false
  const a = createHash('sha256').update(esperada).digest()
  const b = createHash('sha256').update(recibida).digest()
  return timingSafeEqual(a, b)
}

/** En el preview de v0 (desarrollo sin credenciales) se elige la persona a mano. Nunca en producción. */
export function modoPrueba(): boolean {
  return process.env.NODE_ENV === 'development' && !loginConfigurado()
}

function firma(datos: string, clave: string): string {
  return createHmac('sha256', clave).update(datos).digest('base64url')
}

export function crearValorSesion(email: string): string {
  const clave = secreto()
  if (!clave) throw new Error('Falta AUTH_SECRET')
  const datos = Buffer.from(JSON.stringify({ email, exp: Date.now() + DURACION_SESION_S * 1000 })).toString(
    'base64url',
  )
  return `${datos}.${firma(datos, clave)}`
}

export function leerValorSesion(valor: string | undefined): { email: string } | null {
  const clave = secreto()
  if (!valor || !clave) return null
  const [datos, f] = valor.split('.')
  if (!datos || !f) return null
  const esperada = Buffer.from(firma(datos, clave))
  const recibida = Buffer.from(f)
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null
  try {
    const s = JSON.parse(Buffer.from(datos, 'base64url').toString()) as { email?: string; exp?: number }
    if (!s.email || !s.exp || s.exp < Date.now()) return null
    return { email: s.email }
  } catch {
    return null
  }
}

export function opcionesCookie(maxAge: number, path = '/') {
  return {
    httpOnly: true,
    secure: true,
    sameSite: (process.env.NODE_ENV === 'development' ? 'none' : 'lax') as 'none' | 'lax',
    path,
    maxAge,
  }
}

/** Solo rutas internas, para no redirigir a otro sitio después del login. */
export function destinoSeguro(next: string | null | undefined): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/'
}
