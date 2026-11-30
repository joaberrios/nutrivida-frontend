import { useState } from 'react'
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap'

import { useAutenticacion } from '../../hooks/useAutenticacion'
import { useNutricionistas } from '../../hooks/useNutricionistas'
import { vincularCuentaNutricionista } from '../../services/vinculosNutricionistaService'

function VincularNutricionista({ usuarios }) {
  const { token } = useAutenticacion()

  const {
    nutricionistas,
    cargando,
    error: errorListado
  } = useNutricionistas()

  const [idNutricionista, setIdNutricionista] = useState('')
  const [idUsuario, setIdUsuario] = useState('')
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cuentasDisponibles = usuarios.filter(
    usuario => usuario.rol === 'nutricionista' &&
      usuario.activo !== false
  )

  async function guardarVinculo(evento) {
    evento.preventDefault()

    if (procesando) return

    setError('')
    setMensaje('')

    if (!idNutricionista || !idUsuario) {
      setError('Selecciona el profesional y su cuenta.')
      return
    }

    setProcesando(true)

    try {
      await vincularCuentaNutricionista(
        Number(idNutricionista),
        Number(idUsuario),
        token
      )

      setMensaje('Cuenta vinculada correctamente.')
      setIdNutricionista('')
      setIdUsuario('')
    } catch (errorSolicitud) {
      setError(errorSolicitud.message)
    } finally {
      setProcesando(false)
    }
  }

  return (
    <Card className="shadow-sm mb-4">
      <Card.Body>
        <h4 className="text-success mb-3">
          Vincular cuenta de nutricionista
        </h4>

        <p className="text-muted">
          Primero crea una cuenta con rol nutricionista.
          Luego asígnala a un profesional del catálogo.
        </p>

        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        {errorListado && (
          <Alert variant="danger">{errorListado}</Alert>
        )}

        <Form onSubmit={guardarVinculo}>
          <Form.Group className="mb-3">
            <Form.Label>Profesional</Form.Label>
            <Form.Select
              value={idNutricionista}
              onChange={evento => setIdNutricionista(evento.target.value)}
              disabled={cargando || procesando}
              required
            >
              <option value="">Selecciona un nutricionista</option>
              {nutricionistas.map(nutricionista => (
                <option key={nutricionista.id} value={nutricionista.id}>
                  {nutricionista.nombre}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Cuenta del usuario</Form.Label>
            <Form.Select
              value={idUsuario}
              onChange={evento => setIdUsuario(evento.target.value)}
              disabled={procesando}
              required
            >
              <option value="">Selecciona una cuenta</option>
              {cuentasDisponibles.map(usuario => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nombre} {usuario.apellido} — {usuario.correo}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {cuentasDisponibles.length === 0 && (
            <Alert variant="info">
              Todavía no hay cuentas con rol nutricionista.
            </Alert>
          )}

          <Button
            type="submit"
            variant="success"
            disabled={
              procesando ||
              cargando ||
              cuentasDisponibles.length === 0 ||
              nutricionistas.length === 0
            }
          >
            {procesando ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" />
                Guardando...
              </>
            ) : (
              'Vincular cuenta'
            )}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  )
}

export default VincularNutricionista