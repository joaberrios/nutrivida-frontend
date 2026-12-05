import { solicitarApi } from './api'

// Consultar las reservas administrativas con filtros y paginacion.
export function listarReservasAdministracion(
  token,
  pagina = 1,
  estado = 'todas',
  paciente = '',
  fecha = '',
  senal
) {
  const parametros = new URLSearchParams({
    pagina: String(pagina),
    estado,
    paciente,
    fecha
  })

  return solicitarApi(
    `/reservas/administracion?${parametros.toString()}`,
    {
      token,
      senal
    }
  )
}