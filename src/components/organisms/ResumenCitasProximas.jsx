import { useAutenticacion } from '../../hooks/useAutenticacion'
import { useReservas } from '../../hooks/useReservas'
import AvisosCitasProximas from '../molecules/AvisosCitasProximas'

// Mostrar proximas citas en el menu del paciente.
function ResumenCitasProximas() {
  const { token } = useAutenticacion()

  const {
    reservas,
    cargando,
    error
  } = useReservas(token)

  if (cargando || error || !Array.isArray(reservas)) {
    return null
  }

  return (
    <AvisosCitasProximas reservas={reservas} />
  )
}

export default ResumenCitasProximas