import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container,
  Row,
  Col,
  Card,
  Alert,
  Button,
  Form,
  Spinner,
  Table
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioFichaClinica from '../components/organisms/FormularioFichaClinica'
import { useAutenticacion } from '../hooks/useAutenticacion'

import {
  listarPacientesAsignados,
  listarFichasNutricionista,
  guardarFichaClinica,
  actualizarFichaClinica
} from '../services/fichasClinicasService'

const formularioInicial = {
  antecedentes: '',
  objetivos: '',
  observaciones: ''
}

function FichasClinicasNutricionista() {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const [pacientes, setPacientes] = useState([])
  const [fichas, setFichas] = useState([])
  const [idPaciente, setIdPaciente] = useState('')
  const [idFicha, setIdFicha] = useState(null)
  const [datos, setDatos] = useState({ ...formularioInicial })
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  // Obtener la informacion utilizando servicios Axios.
  const cargarListas = useCallback(async (senal) => {
    const [respuestaPacientes, respuestaFichas] =
      await Promise.all([
        listarPacientesAsignados(token, senal),
        listarFichasNutricionista(token, senal)
      ])

    if (senal?.aborted) return

    setPacientes(
      Array.isArray(respuestaPacientes?.pacientes)
        ? respuestaPacientes.pacientes
        : []
    )

    setFichas(
      Array.isArray(respuestaFichas?.fichas)
        ? respuestaFichas.fichas
        : []
    )
  }, [token])

  useEffect(() => {
    const controlador = new AbortController()

    async function cargar() {
      setCargando(true)
      setError('')

      try {
        await cargarListas(controlador.signal)
      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setError(
          errorSolicitud?.message ||
          'No fue posible consultar las fichas clínicas.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    if (token) {
      cargar()
    }

    return () => controlador.abort()
  }, [token, cargarListas, cerrarSesion, navegar])

  // Preparar un formulario vacio.
  function limpiarFormulario() {
    setIdFicha(null)
    setIdPaciente('')
    setDatos({ ...formularioInicial })
  }

  function cambiarCampo(campo, valor) {
    setDatos(actual => ({
      ...actual,
      [campo]: valor
    }))
  }

  // Seleccionar una ficha existente para editarla.
  function editarFicha(ficha) {
    setIdFicha(ficha.id)
    setIdPaciente(String(ficha.paciente_id))

    setDatos({
      antecedentes: ficha.antecedentes ?? '',
      objetivos: ficha.objetivos ?? '',
      observaciones: ficha.observaciones ?? ''
    })

    setError('')
    setMensaje('')
  }

  // Guardar la ficha en PostgreSQL mediante la API.
  async function guardar(evento) {
    evento.preventDefault()

    if (procesando) return

    if (idFicha === null && !idPaciente) {
      setError('Selecciona un paciente.')
      return
    }

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      if (idFicha !== null) {
        await actualizarFichaClinica(idFicha, datos, token)
      } else {
        await guardarFichaClinica(
          Number(idPaciente),
          datos,
          token
        )
      }

      const mensajeExito = idFicha !== null
        ? 'Ficha clínica actualizada correctamente.'
        : 'Ficha clínica creada correctamente.'

      limpiarFormulario()
      await cargarListas()

      setMensaje(mensajeExito)

    } catch (errorSolicitud) {
      if (errorSolicitud?.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setError(
        errorSolicitud?.message ||
        'No fue posible guardar la ficha clínica.'
      )
    } finally {
      setProcesando(false)
    }
  }

  // No ofrecer pacientes que ya tienen ficha con este profesional.
  const pacientesDisponibles = pacientes.filter(
    paciente => !fichas.some(
      ficha => Number(ficha.paciente_id) === Number(paciente.id)
    )
  )

  const fichaSeleccionada = fichas.find(
    ficha => ficha.id === idFicha
  )

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Fichas clínicas
        </h1>

        <p className="text-muted">
          Administra únicamente las fichas de tus pacientes.
        </p>

        <Button
          as={Link}
          to="/menu"
          variant="outline-secondary"
          className="mb-4"
        >
          Volver al menú
        </Button>

        {mensaje && (
          <Alert variant="success" role="status">
            {mensaje}
          </Alert>
        )}

        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}

        {cargando ? (
          <div className="text-center py-5" role="status">
            <Spinner animation="border" variant="success" />
            <p className="mt-2">Cargando fichas clínicas...</p>
          </div>
        ) : (
          <Row className="g-4">
            <Col lg={5}>
              {idFicha === null ? (
                <Form.Group
                  className="mb-3"
                  controlId="pacienteFicha"
                >
                  <Form.Label>
                    Seleccionar paciente
                  </Form.Label>

                  <Form.Select
                    value={idPaciente}
                    disabled={procesando}
                    onChange={evento => {
                      setIdPaciente(evento.target.value)
                      setDatos({ ...formularioInicial })
                      setError('')
                    }}
                  >
                    <option value="">
                      Selecciona un paciente
                    </option>

                    {pacientesDisponibles.map(paciente => (
                      <option
                        key={paciente.id}
                        value={paciente.id}
                      >
                        {paciente.nombre} {paciente.apellido}
                      </option>
                    ))}
                  </Form.Select>

                  <Form.Text>
                    Aparecen pacientes con citas confirmadas
                    que todavía no tienen ficha contigo.
                  </Form.Text>
                </Form.Group>
              ) : (
                <Alert variant="info">
                  Editando ficha de{' '}
                  {fichaSeleccionada?.nombre_paciente}{' '}
                  {fichaSeleccionada?.apellido_paciente}
                </Alert>
              )}

              {(idPaciente || idFicha !== null) && (
                <FormularioFichaClinica
                  datos={datos}
                  modoEdicion={idFicha !== null}
                  procesando={procesando}
                  alCambiar={cambiarCampo}
                  alGuardar={guardar}
                  alCancelar={limpiarFormulario}
                />
              )}

              {idFicha === null &&
                pacientesDisponibles.length === 0 && (
                  <Alert variant="info" className="mt-3">
                    No hay pacientes disponibles para crear
                    una nueva ficha.
                  </Alert>
                )}
            </Col>

            <Col lg={7}>
              <Card className="shadow-sm">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                    <h2 className="h5 text-success mb-0">
                      Fichas registradas
                    </h2>

                    <Button
                      variant="outline-success"
                      size="sm"
                      disabled={procesando}
                      onClick={async () => {
                        setError('')

                        try {
                          await cargarListas()
                        } catch (errorSolicitud) {
                          if (errorSolicitud?.estado === 401) {
                            cerrarSesion()
                            navegar('/login', {
                              replace: true
                            })
                            return
                          }

                          setError(
                            errorSolicitud?.message ||
                            'No fue posible actualizar la lista.'
                          )
                        }
                      }}
                    >
                      Actualizar
                    </Button>
                  </div>

                  {fichas.length === 0 ? (
                    <Alert variant="info" className="mb-0">
                      Todavía no tienes fichas clínicas.
                    </Alert>
                  ) : (
                    <Table responsive striped hover>
                      <thead>
                        <tr>
                          <th>Paciente</th>
                          <th>Objetivos</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>

                      <tbody>
                        {fichas.map(ficha => (
                          <tr key={ficha.id}>
                            <td>
                              {ficha.nombre_paciente}{' '}
                              {ficha.apellido_paciente}
                            </td>

                            <td>
                              {ficha.objetivos}
                            </td>

                            <td>
                              <Button
                                variant="outline-success"
                                size="sm"
                                disabled={procesando}
                                onClick={() => editarFicha(ficha)}
                              >
                                Editar ficha
                              </Button>
                              <Button
                                as={Link}
                                to={`/nutricionista/fichas/${ficha.id}/mediciones`}
                                variant="outline-primary"
                                size="sm"
                                className="ms-2"
                              >
                                Mediciones
                              </Button>
                              <Button
                                as={Link}
                                to={`/nutricionista/fichas/${ficha.id}/plan`}
                                variant="outline-success"
                                size="sm"
                                className="ms-2"
                              >
                                Plan alimenticio
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default FichasClinicasNutricionista