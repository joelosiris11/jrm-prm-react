# 🔥 Configuración de Firebase - PASOS OBLIGATORIOS

## ⚠️ IMPORTANTE: Debes completar estos pasos para que la aplicación funcione

### 1. Habilitar Firebase Authentication

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **jrmredux**
3. En el menú lateral, haz clic en **Authentication**
4. Haz clic en **Get Started** (si es la primera vez)
5. Ve a la pestaña **Sign-in method**
6. Haz clic en **Email/Password**
7. **Habilita** el primer toggle (Email/Password)
8. Haz clic en **Save**

### 2. Configurar Firestore Database

1. En Firebase Console, ve a **Firestore Database**
2. Si no está creada, haz clic en **Create database**
3. Selecciona **Start in test mode** (para desarrollo)
4. Elige una ubicación (ej: `us-central`)
5. Haz clic en **Enable**

### 3. Configurar Reglas de Firestore

1. En **Firestore Database**, ve a la pestaña **Rules**
2. Copia y pega estas reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Admins - permitir lectura para verificar existencia
    match /admins/{adminId} {
      allow read: if true; // Temporal para verificación inicial
      allow create, update: if request.auth != null;
      allow delete: if false;
    }
    
    // Dirigentes
    match /dirigentes/{dirigenteId} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null && (
        request.auth.uid == dirigenteId || 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid))
      );
      allow delete: if exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Simpatizantes - registro público
    match /simpatizantes/{simpatizanteId} {
      allow create: if true; // Cualquiera puede registrarse
      allow read, update: if request.auth != null;
      allow delete: if exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
  }
}
```

3. Haz clic en **Publish**

### 4. Verificar Configuración

Después de completar los pasos anteriores:

1. Recarga la aplicación en el navegador
2. Deberías ver el formulario de creación de admin
3. Completa el formulario y crea el primer admin
4. Serás redirigido automáticamente al panel de administración

## ✅ Checklist

- [ ] Authentication habilitado
- [ ] Email/Password habilitado como método de sign-in
- [ ] Firestore Database creada
- [ ] Reglas de Firestore configuradas y publicadas
- [ ] Aplicación recargada

## 🆘 Si tienes problemas

- Verifica que el proyecto sea **jrmredux**
- Verifica que Authentication esté habilitado
- Verifica que las reglas de Firestore estén publicadas
- Revisa la consola del navegador para más detalles del error

