import { db } from '../config/firebase'
import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore'
import CryptoJS from 'crypto-js'

// Clave secreta para hashear passwords (debe ser la misma que en authService)
const SECRET_KEY = 'jrm-prm-secret-key-2024'

// Hashear password
const hashPassword = (password) => {
  return CryptoJS.HmacSHA256(password, SECRET_KEY).toString()
}

// Verificar si existe algún admin
export const hasAdmin = async () => {
  try {
    const adminsSnapshot = await getDocs(collection(db, 'admins'))
    return !adminsSnapshot.empty
  } catch (error) {
    console.error('Error al verificar admins:', error)
    // Si hay error de permisos o cualquier error, asumimos que no hay admin
    // Esto permite que se muestre el formulario de creación en la primera instalación
    if (error.code === 'permission-denied' || 
        error.code === 'permissions-denied' ||
        error.message?.includes('permission') ||
        error.message?.includes('Missing or insufficient permissions')) {
      console.log('Permisos insuficientes detectados. Mostrando formulario de creación de admin.')
      return false
    }
    // Para cualquier otro error, también retornamos false para permitir creación
    console.log('Error al verificar admin, permitiendo creación:', error.message)
    return false
  }
}

// Generar ID único para usuarios
const generateUserId = () => {
  return `admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Crear el primer admin
export const createFirstAdmin = async (adminData) => {
  try {
    // Verificar que no existan admins (pero no bloquear si hay error de permisos)
    try {
      const exists = await hasAdmin()
      if (exists) {
        return {
          success: false,
          error: 'Ya existe un administrador en el sistema'
        }
      }
    } catch (checkError) {
      // Si hay error al verificar, continuar con la creación (primera vez)
      console.log('No se pudo verificar admin existente, continuando con creación:', checkError)
    }

    // Verificar que el email no esté en uso
    const emailQuery = query(
      collection(db, 'admins'),
      where('email', '==', adminData.email.toLowerCase().trim())
    )
    const emailSnapshot = await getDocs(emailQuery)
    
    if (!emailSnapshot.empty) {
      return {
        success: false,
        error: 'Este email ya está registrado'
      }
    }

    // Generar ID único
    const userId = generateUserId()

    // Crear documento en Firestore
    const adminDoc = {
      nombre: adminData.nombre,
      email: adminData.email.toLowerCase().trim(),
      password: hashPassword(adminData.password), // Hashear password
      role: 'admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }

    await setDoc(doc(db, 'admins', userId), adminDoc)

    return {
      success: true,
      user: {
        id: userId,
        uid: userId,
        email: adminDoc.email,
        nombre: adminDoc.nombre,
        role: 'admin',
        ...adminDoc
      }
    }
  } catch (error) {
    console.error('Error al crear admin:', error)
    let errorMessage = 'Error al crear administrador'
    
    if (error.message?.includes('already exists')) {
      errorMessage = 'Este email ya está en uso'
    } else if (error.message) {
      errorMessage = `Error: ${error.message}`
    }
    
    return {
      success: false,
      error: errorMessage,
      errorCode: error.code
    }
  }
}

// Obtener todos los dirigentes
export const getAllDirigentes = async () => {
  try {
    const q = query(
      collection(db, 'dirigentes'),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    
    const dirigentes = []
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data()
      // No incluir passwords en la respuesta
      const { password, ...dirigenteData } = data
      dirigentes.push({
        id: docSnap.id,
        ...dirigenteData
      })
    })

    return {
      success: true,
      data: dirigentes
    }
  } catch (error) {
    console.error('Error al obtener dirigentes:', error)
    return {
      success: false,
      error: error.message,
      data: []
    }
  }
}

// Obtener un dirigente por ID
export const getDirigenteById = async (id) => {
  try {
    const docRef = doc(db, 'dirigentes', id)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      const data = docSnap.data()
      const { password, ...dirigenteData } = data
      return {
        success: true,
        data: {
          id: docSnap.id,
          ...dirigenteData
        }
      }
    } else {
      return {
        success: false,
        error: 'Dirigente no encontrado'
      }
    }
  } catch (error) {
    console.error('Error al obtener dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Actualizar un dirigente
export const updateDirigente = async (id, updates) => {
  try {
    // Validar que el ID existe
    if (!id) {
      return {
        success: false,
        error: 'ID de dirigente es requerido'
      }
    }

    // Limpiar y validar campos si están presentes
    const cleanUpdates = {}
    
    if (updates.nombre !== undefined) {
      if (!updates.nombre.trim()) {
        return {
          success: false,
          error: 'El nombre no puede estar vacío'
        }
      }
      cleanUpdates.nombre = updates.nombre.trim()
    }

    if (updates.email !== undefined) {
      if (!updates.email.trim()) {
        return {
          success: false,
          error: 'El email no puede estar vacío'
        }
      }
      cleanUpdates.email = updates.email.trim().toLowerCase()
    }

    // Copiar otros campos opcionales con trim si son strings
    const optionalStringFields = ['usuario', 'telefono', 'cedula', 'colegio_electoral', 
                                   'provincia', 'municipio', 'cargo', 'zona_comite']
    
    optionalStringFields.forEach(field => {
      if (updates[field] !== undefined) {
        cleanUpdates[field] = typeof updates[field] === 'string' ? updates[field].trim() : updates[field]
      }
    })

    // Campos booleanos
    const booleanFields = ['activo', 'aprobado']
    booleanFields.forEach(field => {
      if (updates[field] !== undefined) {
        cleanUpdates[field] = updates[field]
      }
    })

    const docRef = doc(db, 'dirigentes', id)
    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al actualizar dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Aprobar un dirigente pendiente
export const approveDirigente = async (id) => {
  try {
    const docRef = doc(db, 'dirigentes', id)
    await updateDoc(docRef, {
      aprobado: true,
      activo: true,
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al aprobar dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Desactivar/Activar un dirigente
export const toggleDirigenteStatus = async (id, activo) => {
  try {
    const docRef = doc(db, 'dirigentes', id)
    await updateDoc(docRef, {
      activo: activo,
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al cambiar estado del dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Restablecer contraseña de un usuario
export const resetPassword = async (userId, newPassword, userType = 'dirigente') => {
  try {
    const CryptoJS = await import('crypto-js')
    const SECRET_KEY = 'jrm-prm-secret-key-2024'
    const hashPassword = (password) => {
      return CryptoJS.default.HmacSHA256(password, SECRET_KEY).toString()
    }

    const docRef = doc(db, userType === 'admin' ? 'admins' : 'dirigentes', userId)
    await updateDoc(docRef, {
      password: hashPassword(newPassword),
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al restablecer contraseña:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Cambiar simpatizante a dirigente
export const convertSimpatizanteToDirigente = async (simpatizanteId, dirigenteData) => {
  try {
    // Obtener datos del simpatizante
    const simpatizanteDoc = await getDoc(doc(db, 'simpatizantes', simpatizanteId))
    if (!simpatizanteDoc.exists()) {
      return {
        success: false,
        error: 'Simpatizante no encontrado'
      }
    }

    const simpatizanteData = simpatizanteDoc.data()
    const CryptoJS = await import('crypto-js')
    const SECRET_KEY = 'jrm-prm-secret-key-2024'
    const hashPassword = (password) => {
      return CryptoJS.default.HmacSHA256(password, SECRET_KEY).toString()
    }

    // Generar ID único para el nuevo dirigente
    const generateUserId = () => {
      return `dirigente_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }
    const userId = generateUserId()

    // Crear dirigente con datos del simpatizante
    const nuevoDirigente = {
      nombre: simpatizanteData.nombre,
      usuario: dirigenteData.usuario || simpatizanteData.usuario,
      cedula: simpatizanteData.cedula,
      telefono: simpatizanteData.telefono,
      email: dirigenteData.email || simpatizanteData.email || '',
      password: hashPassword(dirigenteData.password),
      colegio_electoral: simpatizanteData.colegio_electoral,
      provincia: simpatizanteData.provincia,
      municipio: simpatizanteData.municipio,
      cargo: dirigenteData.cargo || '',
      zona_comite: dirigenteData.zona_comite || '',
      role: 'dirigente',
      activo: false, // Requiere aprobación
      aprobado: false,
      convertidoDesdeSimpatizante: true,
      simpatizanteIdOriginal: simpatizanteId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }

    await setDoc(doc(db, 'dirigentes', userId), nuevoDirigente)

    // Opcional: eliminar o marcar el simpatizante como convertido
    await updateDoc(doc(db, 'simpatizantes', simpatizanteId), {
      convertidoADirigente: true,
      dirigenteId: userId,
      updatedAt: serverTimestamp()
    })

    return {
      success: true,
      dirigenteId: userId
    }
  } catch (error) {
    console.error('Error al convertir simpatizante a dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Eliminar un dirigente
export const deleteDirigente = async (id) => {
  try {
    await deleteDoc(doc(db, 'dirigentes', id))
    return {
      success: true
    }
  } catch (error) {
    console.error('Error al eliminar dirigente:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Obtener estadísticas generales
export const getAdminStats = async () => {
  try {
    // Obtener todos los dirigentes
    const dirigentesResult = await getAllDirigentes()
    const dirigentes = dirigentesResult.data || []

    // Obtener todos los simpatizantes
    const { getAllSimpatizantes: getAllSimpatizantesService } = await import('./simpatizanteService')
    const simpatizantesResult = await getAllSimpatizantesService()
    const simpatizantes = simpatizantesResult.data || []

    // Calcular estadísticas
    const stats = {
      totalDirigentes: dirigentes.length,
      dirigentesActivos: dirigentes.filter(d => d.activo !== false).length,
      totalSimpatizantes: simpatizantes.length,
      simpatizantesPendientes: simpatizantes.filter(s => s.estado === 'pendiente').length,
      simpatizantesLlamados: simpatizantes.filter(s => s.estado === 'llamado').length,
      simpatizantesConfirmados: simpatizantes.filter(s => s.estado === 'confirmado').length,
      simpatizantesPorProvincia: {},
      simpatizantesPorCargo: {}
    }

    // Estadísticas por provincia
    simpatizantes.forEach(s => {
      const prov = s.provincia || 'Sin provincia'
      stats.simpatizantesPorProvincia[prov] = (stats.simpatizantesPorProvincia[prov] || 0) + 1
    })

    // Estadísticas por cargo de dirigente
    dirigentes.forEach(d => {
      const cargo = d.cargo || 'Sin cargo'
      stats.simpatizantesPorCargo[cargo] = (stats.simpatizantesPorCargo[cargo] || 0) + 1
    })

    // Datos para gráficos
    // 1. Tendencia de simpatizantes (últimos 30 días)
    const trendData = generateTrendData(simpatizantes)
    
    // 2. Distribución por provincia (top 10)
    const provinciaData = Object.entries(stats.simpatizantesPorProvincia)
      .map(([provincia, cantidad]) => ({ provincia, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 10)
    
    // 3. Embudo de conversión
    const embudoData = [
      { estado: 'Pendiente', cantidad: stats.simpatizantesPendientes },
      { estado: 'Llamado', cantidad: stats.simpatizantesLlamados },
      { estado: 'Confirmado', cantidad: stats.simpatizantesConfirmados },
      { estado: 'No Contesta', cantidad: simpatizantes.filter(s => s.estado === 'no_contesta').length }
    ]

    stats.trend = trendData
    stats.porProvincia = provinciaData
    stats.embudo = embudoData

    return {
      success: true,
      data: stats
    }
  } catch (error) {
    console.error('Error al obtener estadísticas:', error)
    return {
      success: false,
      error: error.message,
      data: null
    }
  }
}

// Función auxiliar para generar datos de tendencia
const generateTrendData = (simpatizantes) => {
  const last30Days = []
  const today = new Date()
  
  // Generar últimos 30 días
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toLocaleDateString('es-DO', { month: 'short', day: 'numeric' })
    last30Days.push({ fecha: dateStr, cantidad: 0 })
  }

  // Contar simpatizantes por día
  simpatizantes.forEach(s => {
    if (s.createdAt && s.createdAt.toDate) {
      const createdDate = s.createdAt.toDate()
      const diffTime = today - createdDate
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays >= 0 && diffDays < 30) {
        const index = 29 - diffDays
        if (last30Days[index]) {
          last30Days[index].cantidad++
        }
      }
    }
  })

  return last30Days
}

// Asignar simpatizante a dirigente
export const assignSimpatizanteToDirigente = async (simpatizanteId, dirigenteId) => {
  try {
    const docRef = doc(db, 'simpatizantes', simpatizanteId)
    await updateDoc(docRef, {
      dirigenteId: dirigenteId,
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al asignar simpatizante:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Obtener simpatizantes sin asignar
export const getUnassignedSimpatizantes = async () => {
  try {
    // Obtener todos los simpatizantes y filtrar en memoria
    // Esto evita problemas con índices compuestos de Firestore
    const q = query(
      collection(db, 'simpatizantes'),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    
    const simpatizantes = []
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data()
      // Filtrar solo los que no tienen dirigenteId o es null/undefined
      if (!data.dirigenteId) {
        simpatizantes.push({
          id: docSnap.id,
          ...data
        })
      }
    })

    return {
      success: true,
      data: simpatizantes
    }
  } catch (error) {
    console.error('Error al obtener simpatizantes sin asignar:', error)
    return {
      success: false,
      error: error.message,
      data: []
    }
  }
}
