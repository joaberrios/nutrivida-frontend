import { Button, Card, Form } from 'react-bootstrap'

// Formulario reutilizable para crear y editar fichas clinicas.
function FormularioFichaClinica({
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
            ? 'Editar ficha clínica'
            : 'Nueva ficha clínica'}
        </h2>

        <Form onSubmit={alGuardar}>
          <Form.Group className="mb-3" controlId="antecedentes">
            <Form.Label>Antecedentes del paciente</Form.Label>

            <Form.Control
              as="textarea"
              rows={4}
              maxLength={3000}
              value={datos.antecedentes}
              disabled={procesando}
              onChange={evento =>
                alCambiar('antecedentes', evento.target.value)
              }
              placeholder="Registra los antecedentes relevantes"
            />

            <Form.Text>
              Máximo 3000 caracteres.
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3" controlId="objetivos">
            <Form.Label>Objetivos nutricionales</Form.Label>

            <Form.Control
              as="textarea"
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={datos.objetivos}
              disabled={procesando}
              onChange={evento =>
                alCambiar('objetivos', evento.target.value)
              }
              placeholder="Describe los objetivos del tratamiento"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="observaciones">
            <Form.Label>Observaciones clínicas</Form.Label>

            <Form.Control
              as="textarea"
              rows={4}
              maxLength={3000}
              value={datos.observaciones}
              disabled={procesando}
              onChange={evento =>
                alCambiar('observaciones', evento.target.value)
              }
              placeholder="Escribe las observaciones de la atención"
            />
          </Form.Group>

          <div className="d-flex flex-wrap gap-2">
            <Button
              variant="success"
              type="submit"
              disabled={procesando}
            >
              {procesando
                ? 'Guardando...'
                : modoEdicion
                  ? 'Guardar cambios'
                  : 'Crear ficha clínica'}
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

export default FormularioFichaClinica