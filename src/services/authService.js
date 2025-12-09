import { db } from '../config/firebase'
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp 
} from 'firebase/firestore'
import CryptoJS from 'crypto-js'

// Clave secreta para hashear passwords (en producción debería estar en variables de entorno)
const SECRET_KEY = 'jrm-prm-secret-key-2024'

// Hashear password
const hashPassword = (password) => {
  return CryptoJS.HmacSHA256(password, SECRET_KEY).toString()
}

// Verificar password
const verifyPassword = (password, hashedPassword) => {
  const hash = hashPassword(password)
  return hash === hashedPassword
}

// Generar ID único para usuarios
const generateUserId = () => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Iniciar sesión
export const login = async (email, password) => {
  try {
    // Buscar en admins
    const adminsQuery = query(
      collection(db, 'admins'),
      where('email', '==', email.toLowerCase().trim())
    )
    const adminsSnapshot = await getDocs(adminsQuery)
    
    if (!adminsSnapshot.empty) {
      const adminDoc = adminsSnapshot.docs[0]
      const adminData = adminDoc.data()
      
      // Verificar password
      if (verifyPassword(password, adminData.password)) {
        return {
          success: true,
          user: {
            id: adminDoc.id,
            uid: adminDoc.id,
            email: adminData.email,
            nombre: adminData.nombre,
            role: 'admin',
            ...adminData
          }
        }
      } else {
        return {
          success: false,
          error: 'Contraseña incorrecta'
        }
      }
    }

    // Buscar en dirigentes
    const dirigentesQuery = query(
      collection(db, 'dirigentes'),
      where('email', '==', email.toLowerCase().trim())
    )
    const dirigentesSnapshot = await getDocs(dirigentesQuery)
    
    if (!dirigentesSnapshot.empty) {
      const dirigenteDoc = dirigentesSnapshot.docs[0]
      const dirigenteData = dirigenteDoc.data()
      
      // Verificar password
      if (verifyPassword(password, dirigenteData.password)) {
        // Verificar que esté aprobado
        if (dirigenteData.aprobado === false) {
          return {
            success: false,
            error: 'Tu cuenta está pendiente de aprobación. Un administrador debe aprobar tu registro.'
          }
        }
        
        // Verificar que esté activo
        if (dirigenteData.activo === false) {
          return {
            success: false,
            error: 'Tu cuenta está desactivada. Contacta al administrador.'
          }
        }
        
        return {
          success: true,
          user: {
            id: dirigenteDoc.id,
            uid: dirigenteDoc.id,
            email: dirigenteData.email,
            nombre: dirigenteData.nombre,
            role: 'dirigente',
            ...dirigenteData
          }
        }
      } else {
        return {
          success: false,
          error: 'Contraseña incorrecta'
        }
      }
    }

    return {
      success: false,
      error: 'Usuario no encontrado'
    }
  } catch (error) {
    console.error('Error al iniciar sesión:', error)
    return {
      success: false,
      error: 'Error al iniciar sesión. Por favor, intenta de nuevo.'
    }
  }
}

// Registrar un nuevo dirigente
export const registerDirigente = async (userData) => {
  try {
    // Verificar que el email no esté en uso
    const emailQuery = query(
      collection(db, 'dirigentes'),
      where('email', '==', userData.email.toLowerCase().trim())
    )
    const emailSnapshot = await getDocs(emailQuery)
    
    if (!emailSnapshot.empty) {
      return {
        success: false,
        error: 'Este email ya está registrado'
      }
    }

    // Verificar que el usuario no esté en uso
    const usuarioQuery = query(
      collection(db, 'dirigentes'),
      where('usuario', '==', userData.usuario)
    )
    const usuarioSnapshot = await getDocs(usuarioQuery)
    
    if (!usuarioSnapshot.empty) {
      return {
        success: false,
        error: 'Este usuario ya está en uso'
      }
    }

    // Generar ID único
    const userId = generateUserId()

    // Guardar datos en Firestore
    const dirigenteData = {
      nombre: userData.nombre,
      usuario: userData.usuario,
      cedula: userData.cedula,
      telefono: userData.telefono,
      email: userData.email.toLowerCase().trim(),
      password: hashPassword(userData.password), // Hashear password
      colegio_electoral: userData.colegio_electoral,
      provincia: userData.provincia,
      municipio: userData.municipio,
      cargo: userData.cargo,
      zona_comite: userData.zona_comite,
      role: 'dirigente',
      activo: false, // Pendiente de aprobación
      aprobado: false, // Requiere aprobación del admin
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }

    await setDoc(doc(db, 'dirigentes', userId), dirigenteData)

    return {
      success: true,
      user: {
        id: userId,
        uid: userId,
        email: dirigenteData.email,
        nombre: dirigenteData.nombre,
        role: 'dirigente',
        ...dirigenteData
      }
    }
  } catch (error) {
    console.error('Error al registrar dirigente:', error)
    return {
      success: false,
      error: error.message || 'Error al registrar dirigente'
    }
  }
}

// Cerrar sesión
export const logout = async () => {
  // Solo limpiar estado local, no hay sesión en Firebase Auth
  return { success: true }
}

// Obtener datos del usuario actual
export const getCurrentUserData = async (userId) => {
  try {
    // Intentar obtener como dirigente
    const dirigenteDoc = await getDoc(doc(db, 'dirigentes', userId))
    if (dirigenteDoc.exists()) {
      const data = dirigenteDoc.data()
      // No retornar el password
      const { password, ...userData } = data
      return {
        success: true,
        data: userData
      }
    }

    // Intentar obtener como admin
    const adminDoc = await getDoc(doc(db, 'admins', userId))
    if (adminDoc.exists()) {
      const data = adminDoc.data()
      // No retornar el password
      const { password, ...userData } = data
      return {
        success: true,
        data: userData
      }
    }

    return {
      success: false,
      error: 'Usuario no encontrado'
    }
  } catch (error) {
    console.error('Error al obtener datos del usuario:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

// Obtener perfil de dirigente
export const getDirigenteProfile = async (userId) => {
  try {
    const docRef = doc(db, 'dirigentes', userId)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      const data = docSnap.data()
      const { password, ...profileData } = data
      return {
        id: docSnap.id,
        ...profileData
      }
    }
    
    return null
  } catch (error) {
    console.error('Error obteniendo perfil:', error)
    return null
  }
}
