import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import AgendaNutricionista from './AgendaNutricionista'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useAgendaNutricionista } from '../hooks/useAgendaNutricionista'
import { actualizarEstadoReserva } from '../services/estadoReservaService'

vi.mock('../hooks/useAutenticacion', () => ({
  useAutenticacion: vi.fn()
}))

vi.mock('../hooks/useAgendaNutricionista', () => ({
  useAgendaNutricionista: vi.fn()
}))

vi.mock('../services/estadoReservaService', () => ({
  actualizarEstadoReserva: vi.fn()
}))

let recargarAgenda

function crearCita(id, estado) {
  return {
    id,
    paciente: 'Paciente de prueba',
    servicio: 'Consulta nutricional',
    fecha_reserva: '2026-12-14',
    hora_reserva: '10:00',
    duracion_minutos: 50,
    estado
  }
}

function mostrarAgenda(citas) {
  useAgendaNutricionista.mockReturnValue({
    citas,
    cargando: false,
    error: null,
    recargarAgenda
  })

  return render(
    <MemoryRouter>
      <AgendaNutricionista />
    </MemoryRouter>
  )
}

describe('Acciones de citas del nutricionista', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    recargarAgenda = vi.fn()

    useAutenticacion.mockReturnValue({
      token: 'token-prueba',
      cerrarSesion: vi.fn()
    })
  })

  afterEach(() => cleanup())

  it('muestra acciones segun el estado', () => {
    mostrarAgenda([
      crearCita(21, 'pendiente'),
      crearCita(22, 'confirmada'),
      crearCita(23, 'cancelada')
    ])

    expect(
      screen.getAllByRole('button', { name: 'Confirmar' })
    ).toHaveLength(1)

    expect(
      screen.getAllByRole('button', { name: 'Cancelar' })
    ).toHaveLength(2)

    expect(screen.getByText('Sin acciones')).toBeInTheDocument()
  })

  it('confirma una cita y actualiza la agenda', async () => {
    actualizarEstadoReserva.mockResolvedValue({
      reserva: { id: 21, estado: 'confirmada' }
    })

    mostrarAgenda([crearCita(21, 'pendiente')])

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar' })
    )

    await waitFor(() => {
      expect(actualizarEstadoReserva).toHaveBeenCalledWith(
        21, 'confirmada', 'token-prueba'
      )
    })

    expect(
      await screen.findByText('La cita fue confirmada correctamente.')
    ).toBeInTheDocument()

    expect(recargarAgenda).toHaveBeenCalledTimes(1)
  })

  it('solicita confirmacion antes de cancelar', async () => {
    actualizarEstadoReserva.mockResolvedValue({
      reserva: { id: 21, estado: 'cancelada' }
    })

    mostrarAgenda([crearCita(21, 'pendiente')])

    fireEvent.click(
      screen.getByRole('button', { name: 'Cancelar' })
    )

    expect(actualizarEstadoReserva).not.toHaveBeenCalled()

    fireEvent.click(
      screen.getByRole('button', { name: 'Sí, cancelar cita' })
    )

    await waitFor(() => {
      expect(actualizarEstadoReserva).toHaveBeenCalledWith(
        21, 'cancelada', 'token-prueba'
      )
    })

    expect(
      await screen.findByText('La cita fue cancelada correctamente.')
    ).toBeInTheDocument()

    expect(recargarAgenda).toHaveBeenCalledTimes(1)
  })

  it('permite volver sin cancelar', () => {
    mostrarAgenda([crearCita(21, 'pendiente')])

    fireEvent.click(
      screen.getByRole('button', { name: 'Cancelar' })
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Volver' })
    )

    expect(actualizarEstadoReserva).not.toHaveBeenCalled()
    expect(recargarAgenda).not.toHaveBeenCalled()
  })

  it('muestra errores cuando el estado no puede cambiar', async () => {
    const error = new Error('Cambio de estado no permitido')
    error.estado = 409

    actualizarEstadoReserva.mockRejectedValue(error)

    mostrarAgenda([crearCita(21, 'pendiente')])

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmar' })
    )

    expect(
      await screen.findByText('Cambio de estado no permitido')
    ).toBeInTheDocument()

    expect(recargarAgenda).toHaveBeenCalledTimes(1)
  })
})
