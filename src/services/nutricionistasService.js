import { solicitarApi } from './api'

// Obtener todos los nutricionistas.
export function listarNutricionistas(senal) {
  return solicitarApi('/nutricionistas', { senal })
}

// Cambiar el estado de un perfil profesional.
export function actualizarEstadoNutricionista(
  id,
  activo,
  token
) {
  return solicitarApi(`/nutricionistas/${id}/estado`, {
    metodo: 'PUT',
    token,
    datos: { activo }
  })
}
