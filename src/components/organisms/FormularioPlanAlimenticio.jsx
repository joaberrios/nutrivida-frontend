import { Button, Card, Col, Form, Row } from 'react-bootstrap'

const camposComidas = [
  { nombre: 'desayuno', etiqueta: 'Desayuno' },
  { nombre: 'almuerzo', etiqueta: 'Almuerzo' },
  { nombre: 'cena', etiqueta: 'Cena' },
  { nombre: 'colaciones', etiqueta: 'Colaciones' }
]

// Formulario reutilizable para los planes alimenticios.
function FormularioPlanAlimenticio({
  datos,
  modoEdicion,
  procesando,
  alCambiar,
  alGuardar,
  alCancelar
}) {
  return (
    <Card className="shadow-sm">
      <Card.Body>
        <h2 className="h5 text-success mb-3">
          {modoEdicion
            ? 'Editar plan alimenticio'
            : 'Nuevo plan alimenticio'}
        </h2>

        <Form onSubmit={alGuardar}>
          <Form.Group className="mb-3" controlId="tituloPlan">
            <Form.Label>Título del plan</Form.Label>

            <Form.Control
              type="text"
              required
              minLength={5}
              maxLength={120}
              value={datos.titulo}
              disabled={procesando}
              onChange={evento =>
                alCambiar('titulo', evento.target.value)
              }
              placeholder="Ej.: Plan nutricional personalizado"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="objetivoPlan">
            <Form.Label>Objetivo nutricional</Form.Label>

            <Form.Control
              as="textarea"
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={datos.objetivo}
              disabled={procesando}
              onChange={evento =>
                alCambiar('objetivo', evento.target.value)
              }
              placeholder="Describe el objetivo del plan"
            />
          </Form.Group>

          <h3 className="h6 text-success mb-3">
            Distribución de comidas
          </h3>

          <Row className="g-3">
            {camposComidas.map(campo => (
              <Col md={6} key={campo.nombre}>
                <Form.Group controlId={`plan-${campo.nombre}`}>
                  <Form.Label>{campo.etiqueta}</Form.Label>

                  <Form.Control
                    as="textarea"
                    rows={4}
                    maxLength={3000}
                    value={datos[campo.nombre]}
                    disabled={procesando}
                    onChange={evento =>
                      alCambiar(
                        campo.nombre,
                        evento.target.value
                      )
                    }
                    placeholder={`Indicaciones para ${campo.etiqueta.toLowerCase()}`}
                  />
                </Form.Group>
              </Col>
            ))}
          </Row>

          <Form.Group
            className="my-3"
            controlId="recomendacionesPlan"
          >
            <Form.Label>Recomendaciones adicionales</Form.Label>

            <Form.Control
              as="textarea"
              rows={4}
              maxLength={3000}
              value={datos.recomendaciones}
              disabled={procesando}
              onChange={evento =>
                alCambiar(
                  'recomendaciones',
                  evento.target.value
                )
              }
              placeholder="Indicaciones generales para el paciente"
            />
          </Form.Group>

          <div className="d-flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="success"
              disabled={procesando}
            >
              {procesando
                ? 'Guardando...'
                : modoEdicion
                  ? 'Actualizar plan'
                  : 'Guardar plan'}
            </Button>

            <Button
              type="button"
              variant="outline-secondary"
              disabled={procesando}
              onClick={alCancelar}
            >
              Cancelar
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  )
}

export default FormularioPlanAlimenticio