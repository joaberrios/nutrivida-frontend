import { beforeEach, describe, expect, it, vi } from 'vitest'
import { solicitarApi } from './api'
import { vincularCuentaNutricionista } from './vinculosNutricionistaService'

vi.mock('./api', () => ({
  solicitarApi: vi.fn()
}))

describe('Vinculacion de cuentas nutricionistas', () => {
  beforeEach(() => vi.resetAllMocks())

  it('envia los identificadores con permiso administrativo', async () => {
    solicitarApi.mockResolvedValue({
      mensaje: 'Cuenta vinculada correctamente'
    })

    await vincularCuentaNutricionista(2, 9, 'token-admin')

    expect(solicitarApi).toHaveBeenCalledWith(
      '/nutricionistas/2/usuario',
      {
        metodo: 'PUT',
        token: 'token-admin',
        datos: { usuario_id: 9 }
      }
    )
  })

  it('informa cuando la cuenta ya esta vinculada', async () => {
    const error = new Error('Cuenta ya vinculada')
    error.estado = 409
    solicitarApi.mockRejectedValue(error)

    await expect(
      vincularCuentaNutricionista(2, 9, 'token-admin')
    ).rejects.toMatchObject({ estado: 409 })
  })
})