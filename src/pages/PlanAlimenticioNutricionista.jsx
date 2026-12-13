import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Container,
  Card,
  Button,
  Alert,
  Spinner
} from 'react-bootstrap'

import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioPlanAlimenticio from '../components/organisms/FormularioPlanAlimenticio'
import { useAutenticacion } from '../hooks/useAutenticacion'

import {
  obtenerFichaNutricionista
} from '../services/fichasClinicasService'

import {
  obtenerPlanNutricionista,
  guardarPlanNutricionista
} from '../services/planesAlimenticiosService'

const datosIniciales = {
  titulo: '',
  objetivo: '',
  desayuno: '',
  almuerzo: '',
  cena: '',
  colaciones: '',
  recomendaciones: ''
}

function PlanAlimenticioNutricionista() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const [ficha, setFicha] = useState(null)
  const [datos, setDatos] = useState({ ...datosIniciales })
  const [modoEdicion, setModoEdicion] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  // Obtener la ficha y su plan desde la API protegida.
  useEffect(() => {
    if (!token) return

    const controlador = new AbortController()

    async function cargar() {
      setCargando(true)
      setError('')
      setMensaje('')
      setFicha(null)

      try {
        const [respuestaFicha, respuestaPlan] =
          await Promise.all([
            obtenerFichaNutricionista(
              id,
              token,
              controlador.signal
            ),
            obtenerPlanNutricionista(
              id,
              token,
              controlador.signal
            )
          ])

        if (controlador.signal.aborted) return

        setFicha(respuestaFicha.ficha)

        const plan = respuestaPlan?.plan

        setModoEdicion(Boolean(plan))

        setDatos(
          plan
            ? {
                titulo: plan.titulo ?? '',
                objetivo: plan.objetivo ?? '',
                desayuno: plan.desayuno ?? '',
                almuerzo: plan.almuerzo ?? '',
                cena: plan.cena ?? '',
                colaciones: plan.colaciones ?? '',
                recomendaciones: plan.recomendaciones ?? ''
              }
            : { ...datosIniciales }
        )
      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setError(
          errorSolicitud?.message ||
          'No fue posible cargar el plan alimenticio.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargar()

    return () => controlador.abort()
  }, [id, token, cerrarSesion, navegar])

  // Actualizar los campos del formulario.
  function cambiarCampo(campo, valor) {
    setDatos(actual => ({
      ...actual,
      [campo]: valor
    }))
  }

  // Crear o actualizar el plan de la ficha.
  async function guardar(evento) {
    evento.preventDefault()

    if (procesando || !ficha) return

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      await guardarPlanNutricionista(
        id,
        datos,
        token
      )

      setModoEdicion(true)

      setMensaje(
        'Plan alimenticio guardado correctamente.'
      )
    } catch (errorSolicitud) {
      if (errorSolicitud?.estado === 401) {
        cerrarSesion()
        navegar('/login', { replace: true })
        return
      }

      setError(
        errorSolicitud?.message ||
        'No fue posible guardar el plan alimenticio.'
      )
    } finally {
      setProcesando(false)
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <h1 className="text-success mb-3">
          Plan alimenticio
        </h1>

        <Button
          as={Link}
          to="/nutricionista/fichas"
          variant="outline-secondary"
          className="mb-4"
        >
          Volver a fichas clínicas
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
            <Spinner
              animation="border"
              variant="success"
            />
            <p>Cargando plan alimenticio...</p>
          </div>
        ) : ficha ? (
          <>
            <Card className="shadow-sm mb-4">
              <Card.Body>
                <h2 className="h5 text-success">
                  Ficha clínica #{ficha.id}
                </h2>

                <p className="mb-1">
                  Paciente #{ficha.paciente_id}
                </p>

                <p className="mb-0">
                  <strong>Objetivos de la ficha:</strong>{' '}
                  {ficha.objetivos}
                </p>
              </Card.Body>
            </Card>

            <FormularioPlanAlimenticio
              datos={datos}
              modoEdicion={modoEdicion}
              procesando={procesando}
              alCambiar={cambiarCampo}
              alGuardar={guardar}
              alCancelar={() =>
                navegar('/nutricionista/fichas')
              }
            />
          </>
        ) : (
          !error && (
            <Alert variant="info">
              No se encontró la ficha clínica.
            </Alert>
          )
        )}
      </Container>
    </PlantillaPublica>
  )
}

export default PlanAlimenticioNutricionista