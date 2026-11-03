import { NextResponse, type NextRequest } from 'next/server'
import { armarAvisos, emailValido, type TipoAviso } from '@/lib/avisos'
import { htmlAviso } from '@/lib/avisos-mail'
import { hoyArgentina, leerDatosAvisos } from '@/lib/avisos-datos'
import { enviarMail } from '@/lib/graph-mail'

/** Lo llama Vercel Cron: `?tipo=semanal` los lunes y `?tipo=vencimientos` todos los días. */
export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET
  if (!secreto || req.headers.get('authorization') !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const tipo = req.nextUrl.searchParams.get('tipo')
  const tipos: TipoAviso[] =
    tipo === 'semanal' ? ['resumen'] : tipo === 'vencimientos' ? ['vence-pieza', 'vence-pendiente'] : []
  if (!tipos.length) return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 })

  const { datos, equipo, config } = await leerDatosAvisos()
  const avisos = armarAvisos(datos, equipo.filter((m) => emailValido(m.email)), config, hoyArgentina(), tipos)

  const resultados = await Promise.all(
    avisos.map(async (a) => ({
      para: a.para.nombre,
      tipo: a.tipo,
      ...(await enviarMail({ para: a.para.email, asunto: a.asunto, html: htmlAviso(a, req.nextUrl.origin) })),
    })),
  )
  return NextResponse.json({ enviados: resultados.filter((r) => r.ok).length, resultados })
}
