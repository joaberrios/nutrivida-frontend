import { Form } from 'react-bootstrap'

// Seleccionar el estado de las reservas administrativas.
function FiltroEstadoReservas({
  estado,
  cambiarEstado,
  deshabilitado = false
}) {
  return (
    <Form.Group className="mb-4" controlId="filtroEstadoReservas">
      <Form.Label>Filtrar reservas por estado</Form.Label>

      <Form.Select
        value={estado}
        onChange={evento => cambiarEstado(evento.target.value)}
        disabled={deshabilitado}
      >
        <option value="todas">Todas las reservas</option>
        <option value="pendiente">Pendientes</option>
        <option value="confirmada">Confirmadas</option>
        <option value="cancelada">Canceladas</option>
      </Form.Select>
    </Form.Group>
  )
}

export default FiltroEstadoReservas
