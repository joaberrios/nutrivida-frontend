import { useState } from 'react'
import { Form, Button, Alert, Row, Col } from 'react-bootstrap'
import { obtenerFechaChile } from '../../utils/horarios'

// Permitir cambiar la fecha y hora de una reserva existente.
function FormularioReprogramacionPaciente({
  reserva,
  alConfirmar,
  alCancelar,
  guardando = false,
  error = ''
}) {
  const fechaOriginal = String(reserva.fecha_reserva).slice(0, 10)
  const horaOriginal = String(reserva.hora_reserva).slice(0, 5)

  const [fecha, setFecha] = useState(fechaOriginal)
  const [hora, setHora] = useState(horaOriginal)
  const [errorLocal, setErrorLocal] = useState('')

  function guardarCambios(evento) {
    evento.preventDefault()
    setErrorLocal('')

    if (!fecha || !hora) {
      setErrorLocal('Debes seleccionar una fecha y una hora.')
      return
    }

    if (fecha < obtenerFechaChile()) {
      setErrorLocal('No puedes seleccionar una fecha pasada.')
      return
    }

    if (!/^([01][0-9]|2[0-3]):(00|30)$/.test(hora)) {
      setErrorLocal('Selecciona una hora valida cada 30 minutos.')
      return
    }

    const dia = new Date(fecha + 'T00:00:00Z').getUTCDay()

    if (dia === 0 || dia === 6) {
      setErrorLocal('No se atiende los fines de semana.')
      return
    }

    const cierre = dia === 5 ? 780 : 1020
    const [horas, minutos] = hora.split(':').map(Number)
    const inicio = horas * 60 + minutos
    const duracion = Number(reserva.duracion_minutos)

    if (
      !Number.isInteger(duracion) ||
      duracion <= 0 ||
      inicio < 540 ||
      inicio + duracion > cierre
    ) {
      setErrorLocal('El horario no permite completar la atencion.')
      return
    }

    if (fecha === fechaOriginal && hora === horaOriginal) {
      setErrorLocal('Debes seleccionar un horario diferente.')
      return
    }

    alConfirmar({
      fecha_reserva: fecha,
      hora_reserva: hora
    })
  }

  return (
    <Form onSubmit={guardarCambios}>
      {(errorLocal || error) && (
        <Alert variant="danger" role="alert">
          {errorLocal || error}
        </Alert>
      )}

      <Alert variant="info">
        El nuevo horario quedara pendiente de confirmacion
        por el nutricionista.
      </Alert>

      <Row className="g-3 mb-3">
        <Col md={6}>
          <Form.Group controlId="fechaReprogramacion">
            <Form.Label>Nueva fecha</Form.Label>
            <Form.Control
              type="date"
              min={obtenerFechaChile()}
              value={fecha}
              onChange={evento => {
                setFecha(evento.target.value)
                setErrorLocal('')
              }}
              disabled={guardando}
              required
            />
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group controlId="horaReprogramacion">
            <Form.Label>Nueva hora</Form.Label>
            <Form.Control
              type="time"
              min="09:00"
              step={1800}
              value={hora}
              onChange={evento => {
                setHora(evento.target.value)
                setErrorLocal('')
              }}
              disabled={guardando}
              required
            />
          </Form.Group>
        </Col>
      </Row>

      <p className="text-muted small">
        Horario de atencion: lunes a jueves de 09:00 a 17:00
        y viernes de 09:00 a 13:00.
      </p>

      <div className="d-flex gap-2 flex-wrap">
        <Button
          type="submit"
          variant="success"
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Guardar nuevo horario'}
        </Button>

        <Button
          type="button"
          variant="outline-secondary"
          onClick={alCancelar}
          disabled={guardando}
        >
          Volver
        </Button>
      </div>
    </Form>
  )
}

export default FormularioReprogramacionPaciente
