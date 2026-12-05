import { Button } from 'react-bootstrap'

// Mostrar la cancelacion solo en citas que lo permitan.
function BotonCancelarPaciente({
  reserva,
  procesando = false,
  alCancelar
}) {
  const estado = String(reserva.estado || '').toLowerCase()

  const permiteCancelar =
    estado === 'pendiente' ||
    estado === 'confirmada'

  if (!permiteCancelar) {
    return (
      <span className="text-muted">
        Sin acciones
      </span>
    )
  }

  return (
    <Button
      type="button"
      variant="outline-danger"
      size="sm"
      disabled={procesando}
      onClick={() => alCancelar(reserva)}
    >
      Cancelar cita
    </Button>
  )
}

export default BotonCancelarPaciente
