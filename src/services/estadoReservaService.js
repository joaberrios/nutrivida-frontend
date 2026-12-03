import { solicitarApi } from './api'

// Confirmar o cancelar una cita del nutricionista.
export function actualizarEstadoReserva(idReserva, estado, token) {
  return solicitarApi(`/reservas/${idReserva}/estado`, {
    metodo: 'PATCH',
    datos: { estado },
    token
  })
}
