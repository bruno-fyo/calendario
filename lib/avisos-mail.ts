import { conDia, textoFaltan, type Aviso } from './avisos'

const COLOR_EMPRESA = { fyo: '#008eaa', amauta: '#5b7f3a' } as const
const TINTA = '#142c32'
const GRIS = '#5f6f73'
const LINEA = '#e3e8e9'

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

/** HTML con estilos en línea para que se vea igual en Outlook y en la vista previa. */
export function htmlAviso(aviso: Aviso, urlApp?: string): string {
  const filas = aviso.items
    .map((i) => {
      const color = i.empresa ? COLOR_EMPRESA[i.empresa] : TINTA
      const vencido = i.faltan !== undefined && i.faltan < 0
      const chip =
        i.faltan !== undefined
          ? `<span style="display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:${vencido ? '#fde8e6' : '#fff4dc'};color:${vencido ? '#b3261e' : '#8a5a00'}">${esc(textoFaltan(i.faltan))}</span>`
          : ''
      return `<tr><td style="padding:14px 0;border-top:1px solid ${LINEA}">
        <div style="font-size:12px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:.04em">${i.fecha ? esc(conDia(i.fecha)) : 'Sin fecha'}${chip}</div>
        <div style="margin-top:4px;font-size:15px;font-weight:600;color:${TINTA};line-height:1.4">${esc(i.titulo)}</div>
        <div style="margin-top:2px;font-size:13px;color:${GRIS};line-height:1.5">${esc(i.detalle)}</div>
        ${i.extra ? `<div style="margin-top:10px;padding:12px 14px;border-radius:10px;background:#f3f5f6;font-size:13px;color:${TINTA};line-height:1.6;white-space:pre-line">${esc(i.extra)}</div>` : ''}
      </td></tr>`
    })
    .join('')

  const nota = aviso.nota
    ? `<tr><td style="padding:4px 28px 8px">
        <div style="padding:14px 16px;border-left:3px solid ${COLOR_EMPRESA.fyo};background:#eef7f9;border-radius:4px 10px 10px 4px">
          <div style="font-size:12px;font-weight:700;color:${COLOR_EMPRESA.fyo};text-transform:uppercase;letter-spacing:.04em">${aviso.de ? `Mensaje de ${esc(aviso.de)}` : 'Mensaje'}</div>
          <div style="margin-top:4px;font-size:14px;color:${TINTA};line-height:1.6;white-space:pre-line">${esc(aviso.nota)}</div>
        </div>
      </td></tr>`
    : ''

  const boton = urlApp
    ? `<a href="${esc(urlApp)}" style="display:inline-block;margin-top:24px;padding:11px 20px;border-radius:999px;background:${TINTA};color:#ffffff;font-size:14px;font-weight:600;text-decoration:none">Abrir el calendario</a>`
    : ''

  return `<!doctype html><html lang="es"><body style="margin:0;padding:24px 12px;background:#f3f5f6;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px">
    <tr><td style="padding:28px 28px 8px">
      <div style="width:28px;height:4px;border-radius:2px;background:${COLOR_EMPRESA.fyo}"></div>
      <h1 style="margin:14px 0 0;font-size:21px;line-height:1.3;color:${TINTA}">Hola ${esc(aviso.para.nombre)}</h1>
      <p style="margin:8px 0 0;font-size:14px;line-height:1.6;color:${GRIS}">${esc(aviso.intro)}</p>
    </td></tr>
    ${nota}
    <tr><td style="padding:8px 28px 28px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${filas}</table>
      ${boton}
    </td></tr>
  </table>
  <p style="max-width:560px;margin:14px auto 0;font-size:11px;color:${GRIS};text-align:center">${aviso.tipo === 'pieza' ? 'Aviso enviado desde el Calendario' : 'Aviso automático del Calendario'} de Comunicación · fyo y Amauta</p>
</body></html>`
}
