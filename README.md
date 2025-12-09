# 🇩🇴 JRM-PRM - Sistema de Gestión de Simpatizantes

Sistema web moderno para la gestión de simpatizantes y dirigentes del movimiento JRM-PRM en República Dominicana.

## 🔗 Enlaces

- **🌐 App en Vivo**: [https://jrmredux.web.app](https://jrmredux.web.app)
- **📁 Repositorio**: [https://github.com/joelosiris11/jrm-prm-react](https://github.com/joelosiris11/jrm-prm-react)

## 🚀 Características Principales

### Para Administradores
- ✅ Dashboard completo con estadísticas en tiempo real
- ✅ Gestión de dirigentes (CRUD completo)
- ✅ Gestión de simpatizantes (padrón electoral)
- ✅ **📊 Analítica visual con gráficos interactivos**
- ✅ **💾 Exportación de datos (CSV y PDF)**
- ✅ Sistema de aprobación de dirigentes
- ✅ Asignación de simpatizantes a dirigentes

### Para Dirigentes
- ✅ Panel personalizado con sus simpatizantes asignados
- ✅ Gestión de estados (Pendiente, Llamado, Confirmado)
- ✅ Registro de nuevos simpatizantes
- ✅ Búsqueda y filtrado avanzado

### Para Simpatizantes
- ✅ Auto-registro público desde landing page
- ✅ Formulario intuitivo con validación
- ✅ Selección de provincia/municipio/colegio

## 📊 Nuevas Funcionalidades de Analítica (v1.0)

### Gráficos Interactivos
1. **Tendencia de Simpatizantes** - Visualiza registros de los últimos 30 días
2. **Distribución Geográfica** - Top 10 provincias con más simpatizantes
3. **Embudo de Conversión** - Estados de gestión (Pendiente → Confirmado)

### Exportación de Datos
- **CSV** - Exporta dirigentes o simpatizantes filtrados a Excel
- **PDF** - Genera reportes ejecutivos con gráficos

📖 Ver documentación completa: [GUIA_ANALYTICS.md](./GUIA_ANALYTICS.md)

## 🛠️ Tecnologías

### Frontend
- **React 18** - Biblioteca UI
- **Vite** - Build tool y dev server
- **React Router** - Navegación SPA
- **Recharts** - Visualización de datos
- **CSS3** - Estilos modernos con gradientes y animaciones

### Backend
- **Firebase Firestore** - Base de datos NoSQL
- **Firebase Hosting** - Hosting estático
- **CryptoJS** - Hash de contraseñas

### Exportación
- **PapaParse** - Generación de archivos CSV
- **jsPDF + html2canvas** - Generación de reportes PDF

## 📦 Instalación

### Requisitos Previos
- Node.js 16+ 
- npm 8+
- Cuenta de Firebase

### Pasos

1. **Clonar repositorio**
```bash
git clone <repository-url>
cd jrm-prm-react
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar Firebase**
   - Crear proyecto en [Firebase Console](https://console.firebase.google.com)
   - Crear archivo `src/config/firebase.js` con tus credenciales:
   
```javascript
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_STORAGE_BUCKET",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
```

4. **Configurar Firestore Rules**
   - Usar archivo `firestore.rules` del proyecto
   - Ver: [FIRESTORE_SETUP.md](./FIRESTORE_SETUP.md)

5. **Iniciar servidor de desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🏗️ Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run preview  # Preview del build
npm run lint     # Verificar código
```

## 📁 Estructura del Proyecto

```
jrm-prm-react/
├── src/
│   ├── assets/              # Recursos estáticos
│   ├── components/          # Componentes React
│   │   ├── charts/          # 📊 Gráficos de analítica
│   │   ├── export/          # 💾 Botones de exportación
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── ...
│   ├── config/
│   │   └── firebase.js      # Configuración Firebase
│   ├── context/
│   │   └── AuthContext.jsx  # Contexto de autenticación
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── DashboardDirigente.jsx
│   │   └── ...
│   ├── services/            # Lógica de negocio
│   │   ├── adminService.js
│   │   ├── authService.js
│   │   └── ...
│   └── utils/
│       └── municipios.js    # Datos geográficos RD
├── public/                  # Assets públicos
├── firestore.rules          # Reglas de seguridad
├── firebase.json            # Config de Firebase
└── vite.config.js           # Config de Vite
```

## 🔐 Roles y Permisos

### Administrador
- Acceso completo al sistema
- Gestión de dirigentes y simpatizantes
- Aprobación de nuevos dirigentes
- Visualización de analíticas
- Exportación de datos

### Dirigente
- Ver y gestionar simpatizantes asignados
- Registrar nuevos simpatizantes
- Actualizar estados de contacto
- Ver estadísticas personales

### Público
- Auto-registro como simpatizante
- Acceso a información del movimiento

## 🚀 Despliegue

### Firebase Hosting

1. **Instalar Firebase CLI**
```bash
npm install -g firebase-tools
```

2. **Login a Firebase**
```bash
firebase login
```

3. **Inicializar proyecto**
```bash
firebase init hosting
```

4. **Build y deploy**
```bash
npm run build
firebase deploy
```

## 📚 Documentación Adicional

- [ANALYTICS_IMPLEMENTATION.md](./ANALYTICS_IMPLEMENTATION.md) - Detalles técnicos de analítica
- [TECHNICAL_NOTES.md](./TECHNICAL_NOTES.md) - Notas para desarrolladores
- [GUIA_ANALYTICS.md](./GUIA_ANALYTICS.md) - Guía de usuario para gráficos
- [VERIFICATION_CHECKLIST.md](./VERIFICATION_CHECKLIST.md) - Checklist de testing
- [FIRESTORE_SETUP.md](./FIRESTORE_SETUP.md) - Configuración de base de datos

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Changelog

### v1.0.0 (25/11/2025)
- ✅ Sistema completo de autenticación
- ✅ Dashboard de administrador
- ✅ Dashboard de dirigente
- ✅ Registro público de simpatizantes
- ✅ **Gráficos interactivos de analítica**
- ✅ **Exportación CSV y PDF**
- ✅ Sistema de roles y permisos
- ✅ Landing page moderna

## 📞 Soporte

Para consultas o problemas:
- 📧 Email: soporte@jrm-prm.do
- 📖 Documentación: Ver archivos `.md` en el proyecto
- 🐛 Reportar bugs: Issues en GitHub

## 📄 Licencia

Este proyecto es privado y confidencial. Todos los derechos reservados.

## 🙏 Agradecimientos

- Equipo de desarrollo JRM-PRM
- Comunidad React
- Firebase Team
- Recharts contributors

---

**Desarrollado con ❤️ para la transformación digital del movimiento JRM-PRM 🇩🇴**

---

## 🔄 Actualizaciones Recientes

**25/11/2025:** Implementación de sistema de analítica visual
- 3 nuevos gráficos interactivos
- Exportación CSV y PDF
- Documentación completa
- Optimizaciones de rendimiento
