import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Card, Spinner } from 'react-bootstrap'

import { useAutenticacion } from '../../hooks/useAutenticacion'
import { obtenerPlanPaciente } from '../../services/planesAlimenticiosService'

const comidas = [
  { nombre: 'desayuno', etiqueta: 'Desayuno' },
  { nombre: 'almuerzo', etiqueta: 'Almuerzo' },
  { nombre: 'cena', etiqueta: 'Cena' },
  { nombre: 'colaciones', etiqueta: 'Colaciones' }
]

// Mostrar solamente el plan de la ficha seleccionada.
function PlanAlimenticioPaciente({ idFicha }) {
  const navegar = useNavigate()
  const { token, cerrarSesion } = useAutenticacion()

  const [plan, setPlan] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const planVisible = token && idFicha ? plan : null
  const cargandoVisible = token && idFicha ? cargando : false

  useEffect(() => {
    if (!token || !idFicha) return

    const controlador = new AbortController()

    async function cargarPlan() {
      setCargando(true)
      setError('')
      setPlan(null)

      try {
        const respuesta = await obtenerPlanPaciente(
          idFicha,
          token,
          controlador.signal
        )

        if (controlador.signal.aborted) return

        setPlan(respuesta?.plan ?? null)
      } catch (errorSolicitud) {
        if (controlador.signal.aborted) return

        if (errorSolicitud?.estado === 401) {
          cerrarSesion()
          navegar('/login', { replace: true })
          return
        }

        setError(
          errorSolicitud?.message ||
          'No fue posible consultar tu plan alimenticio.'
        )
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarPlan()

    return () => controlador.abort()
  }, [idFicha, token, cerrarSesion, navegar])

  return (
    <Card className="shadow-sm mb-4">
      <Card.Body>
        <h2 className="h5 text-success mb-3">
          Mi plan alimenticio
        </h2>

        {cargandoVisible ? (
          <div className="text-center py-3" role="status">
            <Spinner
              animation="border"
              variant="success"
            />
            <p className="mt-2">
              Cargando tu plan alimenticio...
            </p>
          </div>
        ) : error ? (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        ) : !planVisible ? (
          <Alert variant="info" className="mb-0">
            Tu nutricionista todavÃ­a no ha registrado
            un plan alimenticio para esta ficha.
          </Alert>
        ) : (
          <>
            <h3 className="h6 fw-bold">
              {plan.titulo}
            </h3>

            <h3 className="h6 mt-3">
              Objetivo nutricional
            </h3>

            <p
              className="text-break"
              style={{ whiteSpace: 'pre-wrap' }}
            >
              {plan.objetivo}
            </p>

            {comidas.map(comida => (
              <div key={comida.nombre} className="mb-3">
                <h3 className="h6">
                  {comida.etiqueta}
                </h3>

                <p
                  className="text-break"
                  style={{ whiteSpace: 'pre-wrap' }}
                >
                  {planVisible[comida.nombre] ||
                    'Sin indicaciones registradas.'}
                </p>
              </div>
            ))}

            <h3 className="h6">
              Recomendaciones adicionales
            </h3>

            <p
              className="text-break mb-0"
              style={{ whiteSpace: 'pre-wrap' }}
            >
              {planVisible.recomendaciones ||
                'Sin recomendaciones adicionales.'}
            </p>
          </>
        )}
      </Card.Body>
    </Card>
  )
}

export default PlanAlimenticioPaciente
