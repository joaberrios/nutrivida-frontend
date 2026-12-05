import { Button, Card, Form, Row, Col } from 'react-bootstrap'

// Formulario para registrar las mediciones del paciente.
function FormularioMedicionNutricional({
  datos,
  procesando,
  alCambiar,
  alGuardar
}) {
  return (
    <Card className="shadow-sm">
      <Card.Body>
        <h2 className="h5 text-success mb-3">
          Nueva medición nutricional
        </h2>

        <Form onSubmit={alGuardar}>
          <Form.Group className="mb-3" controlId="fechaMedicion">
            <Form.Label>Fecha de medición</Form.Label>

            <Form.Control
              type="date"
              required
              value={datos.fecha_medicion}
              disabled={procesando}
              onChange={evento =>
                alCambiar('fecha_medicion', evento.target.value)
              }
            />
          </Form.Group>

          <Row className="g-3">
            <Col sm={6}>
              <Form.Group controlId="pesoKg">
                <Form.Label>Peso (kg)</Form.Label>

                <Form.Control
                  type="number"
                  min="0.01"
                  max="500"
                  step="0.01"
                  required
                  value={datos.peso_kg}
                  disabled={procesando}
                  onChange={evento =>
                    alCambiar('peso_kg', evento.target.value)
                  }
                  placeholder="Ej.: 70.50"
                />
              </Form.Group>
            </Col>

            <Col sm={6}>
              <Form.Group controlId="tallaCm">
                <Form.Label>Talla (cm)</Form.Label>

                <Form.Control
                  type="number"
                  min="0.01"
                  max="250"
                  step="0.01"
                  required
                  value={datos.talla_cm}
                  disabled={procesando}
                  onChange={evento =>
                    alCambiar('talla_cm', evento.target.value)
                  }
                  placeholder="Ej.: 175"
                />
              </Form.Group>
            </Col>

            <Col sm={6}>
              <Form.Group controlId="cinturaCm">
                <Form.Label>Cintura (cm)</Form.Label>

                <Form.Control
                  type="number"
                  min="0.01"
                  max="300"
                  step="0.01"
                  required
                  value={datos.cintura_cm}
                  disabled={procesando}
                  onChange={evento =>
                    alCambiar('cintura_cm', evento.target.value)
                  }
                  placeholder="Ej.: 82"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="my-3" controlId="observacionesMedicion">
            <Form.Label>Observaciones</Form.Label>

            <Form.Control
              as="textarea"
              rows={3}
              maxLength={1000}
              value={datos.observaciones}
              disabled={procesando}
              onChange={evento =>
                alCambiar('observaciones', evento.target.value)
              }
              placeholder="Observaciones de la medición"
            />
          </Form.Group>

          <Button
            type="submit"
            variant="success"
            disabled={procesando}
          >
            {procesando ? 'Guardando...' : 'Guardar medición'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  )
}

export default FormularioMedicionNutricional