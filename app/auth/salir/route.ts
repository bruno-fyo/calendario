import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE_SESION, opcionesCookie } from '@/lib/sesion-firma'

export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/login', req.url), 303)
  res.cookies.set(COOKIE_SESION, '', opcionesCookie(0))
  return res
}
