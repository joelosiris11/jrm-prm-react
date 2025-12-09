# Configuración de Firestore Rules

## ⚠️ IMPORTANTE: Configura las reglas de Firestore

Para que la aplicación funcione correctamente, necesitas configurar las reglas de seguridad en Firebase Console.

### Pasos:

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **jrmredux**
3. Ve a **Firestore Database** → **Rules**
4. Copia y pega estas reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura de admins para verificar si existe
    match /admins/{adminId} {
      allow read: if true; // Temporal para permitir verificación
      allow write: if request.auth != null;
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
    
    // Simpatizantes - permitir creación pública
    match /simpatizantes/{simpatizanteId} {
      allow create: if true; // Registro público
      allow read, update: if request.auth != null;
      allow delete: if exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
  }
}
```

5. Haz clic en **Publish**

### Reglas Temporales (Solo para desarrollo):

Si quieres que funcione sin restricciones temporalmente:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    match /simpatizantes/{simpatizanteId} {
      allow create: if true;
    }
    match /admins/{adminId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

⚠️ **NO uses estas reglas en producción** - son solo para desarrollo.

