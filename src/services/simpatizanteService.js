import { db } from '../config/firebase'
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore'

// Crear un nuevo simpatizante
export const createSimpatizante = async (simpatizanteData) => {
  try {
    // Validar campos requeridos
    if (!simpatizanteData.nombre || !simpatizanteData.nombre.trim()) {
      return {
        success: false,
        error: 'El nombre es requerido'
      }
    }

    if (!simpatizanteData.cedula || !simpatizanteData.cedula.trim()) {
      return {
        success: false,
        error: 'La cédula es requerida'
      }
    }

    const data = {
      nombre: simpatizanteData.nombre.trim(),
      usuario: simpatizanteData.usuario?.trim() || '',
      cedula: simpatizanteData.cedula.trim(),
      telefono: simpatizanteData.telefono?.trim() || '',
      email: simpatizanteData.email?.trim() || '',
      colegio_electoral: simpatizanteData.colegio_electoral?.trim() || '',
      provincia: simpatizanteData.provincia?.trim() || '',
      municipio: simpatizanteData.municipio?.trim() || '',
      direccion: simpatizanteData.direccion?.trim() || '',
      fechaNacimiento: simpatizanteData.fechaNacimiento || '',
      edad: simpatizanteData.edad || '',
      colaborar: simpatizanteData.colaborar || false,
      aceptaInvitaciones: simpatizanteData.aceptaInvitaciones || false,
      dirigenteId: simpatizanteData.dirigenteId || null,
      estado: simpatizanteData.estado || 'pendiente',
      fechaRegistro: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }

    const docRef = await addDoc(collection(db, 'simpatizantes'), data)
    
    return {
      success: true,
      id: docRef.id
    }
  } catch (error) {
    console.error('Error al crear simpatizante:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Obtener todos los simpatizantes
export const getAllSimpatizantes = async () => {
  try {
    const q = query(
      collection(db, 'simpatizantes'),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    
    const simpatizantes = []
    querySnapshot.forEach((doc) => {
      simpatizantes.push({
        id: doc.id,
        ...doc.data()
      })
    })

    return {
      success: true,
      data: simpatizantes
    }
  } catch (error) {
    console.error('Error al obtener simpatizantes:', error)
    return {
      success: false,
      error: error.message,
      data: []
    }
  }
}

// Obtener simpatizantes por dirigente
export const getSimpatizantesByDirigente = async (dirigenteId) => {
  try {
    // Si Firestore requiere índice compuesto, se manejará con error específico
    let q
    try {
      // Intentar con orderBy primero
      q = query(
        collection(db, 'simpatizantes'),
        where('dirigenteId', '==', dirigenteId),
        orderBy('createdAt', 'desc')
      )
    } catch (indexError) {
      // Si falla el índice, hacer query simple y ordenar en memoria
      console.log('Usando query simple sin orderBy:', indexError.message)
      q = query(
        collection(db, 'simpatizantes'),
        where('dirigenteId', '==', dirigenteId)
      )
    }
    
    const querySnapshot = await getDocs(q)
    
    const simpatizantes = []
    querySnapshot.forEach((doc) => {
      simpatizantes.push({
        id: doc.id,
        ...doc.data()
      })
    })

    // Ordenar en memoria si no se pudo hacer en la query
    simpatizantes.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0)
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0)
      return dateB - dateA
    })

    return {
      success: true,
      data: simpatizantes
    }
  } catch (error) {
    console.error('Error al obtener simpatizantes por dirigente:', error)
    
    // Si es error de índice faltante, intentar sin orderBy
    if (error.code === 'failed-precondition' || error.message?.includes('index')) {
      try {
        const simpleQuery = query(
          collection(db, 'simpatizantes'),
          where('dirigenteId', '==', dirigenteId)
        )
        const querySnapshot = await getDocs(simpleQuery)
        
        const simpatizantes = []
        querySnapshot.forEach((doc) => {
          simpatizantes.push({
            id: doc.id,
            ...doc.data()
          })
        })

        // Ordenar en memoria
        simpatizantes.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0)
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0)
          return dateB - dateA
        })

        return {
          success: true,
          data: simpatizantes
        }
      } catch (retryError) {
        return {
          success: false,
          error: retryError.message,
          data: []
        }
      }
    }
    
    return {
      success: false,
      error: error.message,
      data: []
    }
  }
}

// Obtener un simpatizante por ID
export const getSimpatizanteById = async (id) => {
  try {
    const docRef = doc(db, 'simpatizantes', id)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return {
        success: true,
        data: {
          id: docSnap.id,
          ...docSnap.data()
        }
      }
    } else {
      return {
        success: false,
        error: 'Simpatizante no encontrado'
      }
    }
  } catch (error) {
    console.error('Error al obtener simpatizante:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Actualizar un simpatizante
export const updateSimpatizante = async (id, updates) => {
  try {
    // Validar que el ID existe
    if (!id) {
      return {
        success: false,
        error: 'ID de simpatizante es requerido'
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

    if (updates.cedula !== undefined) {
      if (!updates.cedula.trim()) {
        return {
          success: false,
          error: 'La cédula no puede estar vacía'
        }
      }
      cleanUpdates.cedula = updates.cedula.trim()
    }

    // Copiar otros campos opcionales con trim si son strings
    const optionalStringFields = ['usuario', 'telefono', 'email', 'colegio_electoral', 
                                   'provincia', 'municipio', 'direccion', 'fechaNacimiento', 'edad']
    
    optionalStringFields.forEach(field => {
      if (updates[field] !== undefined) {
        cleanUpdates[field] = typeof updates[field] === 'string' ? updates[field].trim() : updates[field]
      }
    })

    // Campos que no necesitan trim
    const otherFields = ['colaborar', 'aceptaInvitaciones', 'dirigenteId', 'estado', 
                         'convertidoADirigente', 'notas']
    
    otherFields.forEach(field => {
      if (updates[field] !== undefined) {
        cleanUpdates[field] = updates[field]
      }
    })

    const docRef = doc(db, 'simpatizantes', id)
    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al actualizar simpatizante:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Eliminar un simpatizante
export const deleteSimpatizante = async (id) => {
  try {
    await deleteDoc(doc(db, 'simpatizantes', id))
    return {
      success: true
    }
  } catch (error) {
    console.error('Error al eliminar simpatizante:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Actualizar estado de llamada
export const updateLlamadaEstado = async (id, estado, notas = '') => {
  try {
    const docRef = doc(db, 'simpatizantes', id)
    await updateDoc(docRef, {
      estado,
      notas,
      ultimaLlamada: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    return {
      success: true
    }
  } catch (error) {
    console.error('Error al actualizar estado de llamada:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

