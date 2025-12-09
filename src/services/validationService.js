import { db } from '../config/firebase'
import { collection, query, where, getDocs } from 'firebase/firestore'

// Verificar si una cédula ya existe
export const checkCedulaExists = async (cedula) => {
  try {
    // Limpiar la cédula para comparar (sin guiones)
    const cleanedCedula = cedula.replace(/[^0-9]/g, '')
    
    // Buscar en dirigentes
    const dirigentesQuery = query(
      collection(db, 'dirigentes'),
      where('cedula', '==', cedula)
    )
    const dirigentesSnapshot = await getDocs(dirigentesQuery)
    
    if (!dirigentesSnapshot.empty) {
      return {
        exists: true,
        type: 'dirigente',
        message: 'Esta cédula ya está registrada como dirigente'
      }
    }

    // Buscar en simpatizantes
    const simpatizantesQuery = query(
      collection(db, 'simpatizantes'),
      where('cedula', '==', cedula)
    )
    const simpatizantesSnapshot = await getDocs(simpatizantesQuery)
    
    if (!simpatizantesSnapshot.empty) {
      return {
        exists: true,
        type: 'simpatizante',
        message: 'Esta cédula ya está registrada como simpatizante'
      }
    }

    // Buscar en admins
    const adminsQuery = query(
      collection(db, 'admins'),
      where('cedula', '==', cedula)
    )
    const adminsSnapshot = await getDocs(adminsQuery)
    
    if (!adminsSnapshot.empty) {
      return {
        exists: true,
        type: 'admin',
        message: 'Esta cédula ya está registrada'
      }
    }

    return {
      exists: false,
      message: 'Cédula disponible'
    }
  } catch (error) {
    console.error('Error al verificar cédula:', error)
    // En caso de error, permitir el registro (mejor experiencia de usuario)
    return {
      exists: false,
      error: true,
      message: 'No se pudo verificar la cédula, pero puedes continuar'
    }
  }
}

// Verificar si un email ya existe
export const checkEmailExists = async (email) => {
  try {
    const emailLower = email.toLowerCase().trim()
    
    // Buscar en dirigentes
    const dirigentesQuery = query(
      collection(db, 'dirigentes'),
      where('email', '==', emailLower)
    )
    const dirigentesSnapshot = await getDocs(dirigentesQuery)
    
    if (!dirigentesSnapshot.empty) {
      return {
        exists: true,
        type: 'dirigente',
        message: 'Este email ya está registrado'
      }
    }

    // Buscar en admins
    const adminsQuery = query(
      collection(db, 'admins'),
      where('email', '==', emailLower)
    )
    const adminsSnapshot = await getDocs(adminsQuery)
    
    if (!adminsSnapshot.empty) {
      return {
        exists: true,
        type: 'admin',
        message: 'Este email ya está registrado'
      }
    }

    return {
      exists: false,
      message: 'Email disponible'
    }
  } catch (error) {
    console.error('Error al verificar email:', error)
    return {
      exists: false,
      error: true,
      message: 'No se pudo verificar el email'
    }
  }
}

