# 🔥 Actualizar Reglas de Firestore

## ⚠️ IMPORTANTE: Copia y pega estas reglas en Firebase Console

1. Ve a: https://console.firebase.google.com/project/jrmredux/firestore/rules
2. **BORRA** las reglas actuales
3. **COPIA Y PEGA** estas reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura pública de admins para verificar si existe
    match /admins/{adminId} {
      allow read: if true;
      // Permitir crear admins sin autenticación (para crear el primer admin)
      allow create: if true;
      // Permitir actualizar/eliminar
      allow update, delete: if true;
    }
    
    // Dirigentes - permitir crear sin autenticación (registro público)
    match /dirigentes/{dirigenteId} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if true;
    }
    
    // Simpatizantes - registro público
    match /simpatizantes/{simpatizanteId} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if true;
    }
    
    // Cualquier otro documento - sin acceso por defecto
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

4. Haz clic en **"Publish"**

## ✅ Listo!

Después de actualizar las reglas, podrás crear el primer admin sin problemas.

---

**Nota:** Estas reglas permiten acceso completo a las colecciones principales. En producción, deberías restringir más después de crear el primer admin, pero por ahora esto permitirá que todo funcione.
