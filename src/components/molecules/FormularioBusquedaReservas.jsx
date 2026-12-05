import { useState } from 'react'
import { Button, Form, Row, Col } from 'react-bootstrap'

// Formulario de busqueda de reservas administrativas.
function FormularioBusquedaReservas({
  pacienteInicial = '',
  fechaInicial = '',
  aplicarBusqueda,
  cargando = false
}) {
  const [paciente, setPaciente] = useState(pacienteInicial)
  const [fecha, setFecha] = useState(fechaInicial)

  function buscarReservas(evento) {
    evento.preventDefault()

    if (cargando) return

    aplicarBusqueda(paciente, fecha)
  }

  function limpiarBusqueda() {
    if (cargando) return

    setPaciente('')
    setFecha('')
    aplicarBusqueda('', '')
  }

  return (
    <Form onSubmit={buscarReservas} className="mb-4">
      <Row className="g-3">
        <Col md={5}>
          <Form.Group controlId="buscarPaciente">
            <Form.Label>Nombre del paciente</Form.Label>
            <Form.Control
              type="search"
              placeholder="Buscar por nombre"
              value={paciente}
              onChange={evento => setPaciente(evento.target.value)}
              maxLength={100}
            />
          </Form.Group>
        </Col>

        <Col md={4}>
          <Form.Group controlId="buscarFecha">
            <Form.Label>Fecha de la cita</Form.Label>
            <Form.Control
              type="date"
              value={fecha}
              onChange={evento => setFecha(evento.target.value)}
            />
          </Form.Group>
        </Col>

        <Col md={3} className="d-flex align-items-end gap-2">
          <Button
            type="submit"
            variant="success"
            disabled={cargando}
          >
            Buscar
          </Button>

          <Button
            type="button"
            variant="outline-secondary"
            disabled={cargando}
            onClick={limpiarBusqueda}
          >
            Limpiar
          </Button>
        </Col>
      </Row>
    </Form>
  )
}

export default FormularioBusquedaReservas
