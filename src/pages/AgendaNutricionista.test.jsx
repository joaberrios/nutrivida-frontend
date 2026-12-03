import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import AgendaNutricionista from './AgendaNutricionista'
import { useAutenticacion } from '../hooks/useAutenticacion'
import { useAgendaNutricionista } from '../hooks/useAgendaNutricionista'

vi.mock('../hooks/useAutenticacion', () => ({
  useAutenticacion: vi.fn()
}))

vi.mock('../hooks/useAgendaNutricionista', () => ({
  useAgendaNutricionista: vi.fn()
}))

function mostrarAgenda() {
  return render(
    <MemoryRouter>
      <AgendaNutricionista />
    </MemoryRouter>
  )
}

describe('Pantalla de agenda nutricional', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    useAutenticacion.mockReturnValue({
      autenticado: true,
      usuario: { id: 9, rol: 'nutricionista' },
      token: 'token-prueba',
      cerrarSesion: vi.fn()
    })

    useAgendaNutricionista.mockReturnValue({
      citas: [],
      cargando: false,
      error: null,
      recargarAgenda: vi.fn()
    })
  })

  afterEach(() => cleanup())

  it('muestra las citas del profesional', () => {
    useAgendaNutricionista.mockReturnValue({
      citas: [{
        id: 21,
        paciente: 'Paciente Ficticio',
        servicio: 'Consulta nutricional',
        fecha_reserva: '2026-12-10',
        hora_reserva: '10:00',
        duracion_minutos: 50,
        estado: 'confirmada'
      }],
      cargando: false,
      error: null,
      recargarAgenda: vi.fn()
    })

    mostrarAgenda()

    expect(screen.getByText('Paciente Ficticio')).toBeInTheDocument()
    expect(screen.getByText('Consulta nutricional')).toBeInTheDocument()
    expect(screen.getByText('confirmada')).toBeInTheDocument()
  })

  it('informa cuando no existen citas', () => {
    mostrarAgenda()

    expect(
      screen.getByText('No tienes citas asignadas.')
    ).toBeInTheDocument()
  })

  it('muestra errores de acceso', () => {
    const error = new Error('La cuenta no tiene un nutricionista asignado')
    error.estado = 403

    useAgendaNutricionista.mockReturnValue({
      citas: [],
      cargando: false,
      error,
      recargarAgenda: vi.fn()
    })

    mostrarAgenda()

    expect(
      screen.getByText('La cuenta no tiene un nutricionista asignado')
    ).toBeInTheDocument()
  })
})