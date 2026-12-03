import { Button } from 'react-bootstrap'

// Mostrar acciones según el estado actual de cada reserva.
function AccionesReserva({
  cita,
  procesando,
  onConfirmar,
  onCancelar
}) {
  const estado = String(cita.estado || '').toLowerCase()

  if (estado !== 'pendiente' && estado !== 'confirmada') {
    return <span className="text-muted">Sin acciones</span>
  }

  return (
    <div className="d-flex gap-2 flex-wrap">
      {estado === 'pendiente' && (
        <Button
          variant="outline-success"
          size="sm"
          disabled={procesando}
          onClick={() => onConfirmar(cita.id)}
        >
          Confirmar
        </Button>
      )}

      <Button
        variant="outline-danger"
        size="sm"
        disabled={procesando}
        onClick={() => onCancelar(cita)}
      >
        Cancelar
      </Button>
    </div>
  )
}

export default AccionesReserva
