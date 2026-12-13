import { useState } from 'react'
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap'

import { useAutenticacion } from '../../hooks/useAutenticacion'
import { useNutricionistas } from '../../hooks/useNutricionistas'
import { vincularCuentaNutricionista } from '../../services/vinculosNutricionistaService'
import { actualizarEstadoNutricionista } from '../../services/nutricionistasService'

function VincularNutricionista({ usuarios }) {
  const { token } = useAutenticacion()

  const {
    nutricionistas,
    cargando,
    error: errorListado,
    recargarNutricionistas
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
      recargarNutricionistas()
    } catch (errorSolicitud) {
      setError(errorSolicitud.message)
    } finally {
      setProcesando(false)
    }
  }

  async function cambiarEstado(nutricionista) {
    if (procesando) return

    const nuevoEstado = !nutricionista.activo

    const confirmacion = window.confirm(
      nuevoEstado
        ? `¿Deseas activar el perfil de ${nutricionista.nombre}?`
        : `¿Deseas desactivar el perfil de ${nutricionista.nombre}? El profesional perderá el acceso a su agenda mientras esté desactivado.`
    )

    if (!confirmacion) return

    setError('')
    setMensaje('')
    setProcesando(true)

    try {
      const resultado = await actualizarEstadoNutricionista(
        nutricionista.id,
        nuevoEstado,
        token
      )

      setMensaje(resultado.mensaje)
      recargarNutricionistas()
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

              {nutricionistas
                .filter(nutricionista => nutricionista.activo)
                .map(nutricionista => (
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
              Todavía no hay cuentas activas con rol nutricionista.
            </Alert>
          )}

          <Button
            type="submit"
            variant="success"
            disabled={
              procesando ||
              cargando ||
              cuentasDisponibles.length === 0 ||
              !nutricionistas.some(n => n.activo)
            }
          >
            {procesando ? 'Guardando...' : 'Vincular cuenta'}
          </Button>
        </Form>

        <hr className="my-4" />

        <h5 className="mb-3">Estado de los profesionales</h5>

        {cargando ? (
          <Spinner animation="border" size="sm" />
        ) : (
          nutricionistas.map(nutricionista => (
            <div
              key={nutricionista.id}
              className="d-flex justify-content-between align-items-center border rounded p-3 mb-2"
            >
              <div>
                <strong>{nutricionista.nombre}</strong>

                <div className="small text-muted">
                  {nutricionista.usuario_id
                    ? 'Cuenta vinculada'
                    : 'Sin cuenta vinculada'}
                </div>

                <span
                  className={`badge mt-1 ${
                    nutricionista.activo
                      ? 'bg-success'
                      : 'bg-secondary'
                  }`}
                >
                  {nutricionista.activo ? 'Activo' : 'Inactivo'}
                </span>

                {!nutricionista.activo && (
                  <div className="small text-danger mt-1">
                    Perfil desactivado. No puede acceder a su agenda.
                  </div>
                )}
              </div>

              <Button
                size="sm"
                variant={nutricionista.activo ? 'outline-danger' : 'outline-success'}
                disabled={procesando}
                onClick={() => cambiarEstado(nutricionista)}
              >
                {nutricionista.activo ? 'Desactivar' : 'Activar'}
              </Button>
            </div>
          ))
        )}
      </Card.Body>
    </Card>
  )
}

export default VincularNutricionista
