import { beforeEach, describe, expect, it, vi } from 'vitest'
import { solicitarApi } from './api'
import { actualizarEstadoReserva } from './estadoReservaService'

vi.mock('./api', () => ({
  solicitarApi: vi.fn()
}))

describe('Estados de reservas del nutricionista', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('confirma una cita con JWT', async () => {
    solicitarApi.mockResolvedValue({
      reserva: { id: 15, estado: 'confirmada' }
    })

    const resultado = await actualizarEstadoReserva(
      15, 'confirmada', 'token-prueba'
    )

    expect(solicitarApi).toHaveBeenCalledWith(
      '/reservas/15/estado',
      {
        metodo: 'PATCH',
        datos: { estado: 'confirmada' },
        token: 'token-prueba'
      }
    )

    expect(resultado.reserva.estado).toBe('confirmada')
  })

  it('cancela una cita con JWT', async () => {
    solicitarApi.mockResolvedValue({
      reserva: { id: 15, estado: 'cancelada' }
    })

    const resultado = await actualizarEstadoReserva(
      15, 'cancelada', 'token-prueba'
    )

    expect(resultado.reserva.estado).toBe('cancelada')
  })

  it('rechaza reservas sin autorizacion', async () => {
    const error = new Error('Reserva no encontrada')
    error.estado = 404

    solicitarApi.mockRejectedValue(error)

    await expect(
      actualizarEstadoReserva(15, 'confirmada', 'token-ajeno')
    ).rejects.toMatchObject({ estado: 404 })
  })

  it('rechaza cambios de estado no permitidos', async () => {
    const error = new Error('Cambio no permitido')
    error.estado = 409

    solicitarApi.mockRejectedValue(error)

    await expect(
      actualizarEstadoReserva(15, 'confirmada', 'token-prueba')
    ).rejects.toMatchObject({ estado: 409 })
  })
})
