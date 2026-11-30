import { beforeEach, describe, expect, it, vi } from 'vitest'
import { solicitarApi } from './api'
import { listarAgendaNutricionista } from './agendaNutricionistaService'

vi.mock('./api', () => ({
  solicitarApi: vi.fn()
}))

describe('Servicio de agenda del nutricionista', () => {
  beforeEach(() => vi.resetAllMocks())

  it('consulta las citas usando el JWT', async () => {
    const citas = [{ id: 1, paciente: 'Paciente Ficticio' }]
    solicitarApi.mockResolvedValue(citas)

    const resultado = await listarAgendaNutricionista('token-prueba')

    expect(resultado).toEqual(citas)
    expect(solicitarApi).toHaveBeenCalledWith(
      '/nutricionistas/mis-citas',
      { token: 'token-prueba', senal: undefined }
    )
  })

  it('acepta una agenda vacia', async () => {
    solicitarApi.mockResolvedValue([])

    expect(await listarAgendaNutricionista('token')).toEqual([])
  })

  it('propaga un acceso prohibido', async () => {
    const error = new Error('Acceso prohibido')
    error.estado = 403
    solicitarApi.mockRejectedValue(error)

    await expect(
      listarAgendaNutricionista('token')
    ).rejects.toMatchObject({ estado: 403 })
  })
})