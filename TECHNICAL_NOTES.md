# 🔧 Notas Técnicas - Sistema de Analítica y Exportación

## 📐 Arquitectura de Componentes

### Componentes de Gráficos (src/components/charts/)

#### SimpatizantesTrend.jsx
**Propósito:** Visualizar tendencia temporal de registros

**Props:**
- `data` (Array): Array de objetos `{ fecha: string, cantidad: number }`

**Dependencias:**
- recharts: LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer

**Personalización:**
```jsx
<Line 
  type="monotone"           // Tipo de interpolación
  dataKey="cantidad"        // Key del dato en Y
  stroke="#4A90E2"          // Color de línea
  strokeWidth={3}           // Grosor
  dot={{ fill: '#4A90E2', r: 4 }}  // Puntos
/>
```

**Fallback:** Si `data` está vacío o es null, muestra mensaje "No hay datos disponibles"

---

#### ProvinciaDistribution.jsx
**Propósito:** Mostrar distribución geográfica con gráfico de barras

**Props:**
- `data` (Array): Array de objetos `{ provincia: string, cantidad: number }`

**Características:**
- Paleta de 8 colores rotativa (COLORS array)
- Rotación de labels en X axis (-45°) para legibilidad
- Altura de XAxis aumentada (100px) para acomodar labels rotados

**Personalización de colores:**
```jsx
const COLORS = ['#4A90E2', '#50C878', '#FFB74D', '#E57373', 
                '#BA68C8', '#4DB6AC', '#FF8A65', '#9575CD']
```

---

#### ConversionFunnel.jsx
**Propósito:** Embudo de conversión horizontal

**Props:**
- `data` (Array): Array de objetos `{ estado: string, cantidad: number }`

**Colores por estado:**
```jsx
const FUNNEL_COLORS = {
  'Pendiente': '#FFB74D',      // Naranja/Amarillo
  'Llamado': '#4A90E2',        // Azul
  'Confirmado': '#50C878',     // Verde
  'No Contesta': '#E57373'     // Rojo
}
```

**Layout:** Horizontal (layout="vertical" en BarChart invierte los ejes)

---

### Componentes de Exportación (src/components/export/)

#### ExportCSVButton.jsx
**Propósito:** Exportar datos a CSV usando papaparse

**Props:**
- `data` (Array): Array de objetos planos
- `filename` (String): Nombre del archivo (default: 'admin-data.csv')
- `label` (String): Texto del botón (default: 'Exportar CSV')

**Validaciones:**
- Verifica que `data` no esté vacío
- Maneja errores con try-catch
- Muestra alert si falla

**Flujo técnico:**
```javascript
1. Papa.unparse(data) → Convierte array a CSV string
2. Blob([csv], { type: 'text/csv;charset=utf-8;' }) → Crea blob
3. URL.createObjectURL(blob) → Genera URL temporal
4. createElement('a') + click() → Descarga
5. URL.revokeObjectURL(url) → Limpia memoria
```

---

#### ExportPDFButton.jsx
**Propósito:** Capturar elemento HTML y generar PDF

**Props:**
- `elementId` (String): ID del elemento a capturar
- `filename` (String): Nombre del archivo (default: 'admin-report.pdf')
- `label` (String): Texto del botón (default: 'Exportar PDF')
- `loading` (Boolean): Estado de carga (default: false)

**Configuración html2canvas:**
```javascript
{
  scale: 2,              // Resolución 2x para mejor calidad
  useCORS: true,         // Permitir imágenes cross-origin
  logging: false,        // Desactivar logs console
  backgroundColor: '#ffffff'  // Fondo blanco
}
```

**Manejo de páginas múltiples:**
- Calcula altura del contenido vs página
- Agrega páginas automáticamente si `heightLeft > 0`
- Ajusta posición para continuidad visual

---

## 🔄 Flujo de Datos

### getAdminStats() - adminService.js

**Entrada:** Ninguna (función autosuficiente)

**Proceso:**
1. Obtiene dirigentes de Firestore
2. Obtiene simpatizantes de Firestore (dynamic import)
3. Calcula estadísticas base
4. Genera datos de tendencia (últimos 30 días)
5. Genera distribución por provincia (top 10)
6. Genera embudo de conversión (4 estados)

**Salida:**
```javascript
{
  success: true,
  data: {
    // Estadísticas básicas
    totalDirigentes: number,
    dirigentesActivos: number,
    totalSimpatizantes: number,
    simpatizantesPendientes: number,
    simpatizantesLlamados: number,
    simpatizantesConfirmados: number,
    
    // Mapas
    simpatizantesPorProvincia: Object,
    simpatizantesPorCargo: Object,
    
    // Datos para gráficos
    trend: Array<{ fecha, cantidad }>,
    porProvincia: Array<{ provincia, cantidad }>,
    embudo: Array<{ estado, cantidad }>
  }
}
```

---

### generateTrendData() - Función auxiliar

**Entrada:** `simpatizantes` (Array)

**Algoritmo:**
```javascript
1. Crear array de 30 días (hoy - 29 días)
2. Inicializar cantidad = 0 para cada día
3. Para cada simpatizante:
   a. Obtener fecha de creación (createdAt.toDate())
   b. Calcular diferencia en días con hoy
   c. Si está en rango (0-29 días):
      - Encontrar índice correspondiente
      - Incrementar cantidad
4. Retornar array con formato: { fecha: "Nov 24", cantidad: 5 }
```

**Formato de fecha:**
```javascript
date.toLocaleDateString('es-DO', { 
  month: 'short',  // "Nov"
  day: 'numeric'   // "24"
})
```

---

## 🎨 Sistema de Estilos

### Variables CSS Utilizadas

```css
/* Colores principales */
--primary-color: #1639A7
--primary-gradient: linear-gradient(135deg, #1639A7 0%, #0D2459 100%)
--surface-color: #FFFFFF
--background-color: #F5F7FA

/* Bordes y sombras */
--border-radius: 12px
--border-radius-xl: 16px
--border-radius-2xl: 24px
--border-color: #E2E8F0
--shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.1)
--shadow-xl: 0 15px 35px rgba(0, 0, 0, 0.15)
--shadow-2xl: 0 25px 50px rgba(0, 0, 0, 0.2)

/* Transiciones */
--transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)
--transition-bounce: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)
```

### Clases Principales

#### .charts-section
```css
margin-top: 3rem;
padding-top: 3rem;
border-top: 2px solid var(--border-color);
```
**Uso:** Separador visual entre estadísticas y gráficos

#### .charts-grid
```css
display: grid;
grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
gap: 2rem;
```
**Comportamiento:** 
- Desktop: 2-3 columnas
- Tablet: 2 columnas
- Mobile (<1200px): 1 columna

#### .chart-card
```css
background: var(--surface-color);
padding: 2rem;
border-radius: var(--border-radius-xl);
box-shadow: var(--shadow-lg);
transition: var(--transition);
```
**Hover effect:**
- `transform: translateY(-5px)` - Levanta la card
- `box-shadow: var(--shadow-2xl)` - Aumenta sombra
- `border-color: var(--primary-color)` - Borde azul

---

## 🔍 Optimizaciones de Performance

### 1. useMemo para Datos de Exportación

**Problema:** Recalcular datos en cada render
**Solución:** Memoizar transformación de datos

```jsx
const exportDirigentesData = useMemo(() => {
  return filteredDirigentes.map(d => ({
    Nombre: d.nombre,
    // ... más campos
  }))
}, [filteredDirigentes])  // Solo recalcula si cambia
```

**Beneficio:** 
- Reduce cálculos innecesarios
- Mejora responsividad de UI
- Ideal para datasets grandes

---

### 2. Lazy Loading de Recharts

**Implementación actual:** Import directo
**Mejora futura (opcional):**

```jsx
import { lazy, Suspense } from 'react'

const SimpatizantesTrend = lazy(() => 
  import('../components/charts/SimpatizantesTrend')
)

// En render:
<Suspense fallback={<div>Cargando gráfico...</div>}>
  <SimpatizantesTrend data={stats?.trend} />
</Suspense>
```

**Beneficio:** Reduce bundle inicial

---

### 3. Debounce en Búsqueda

**Implementación actual:** onChange directo
**Mejora futura (opcional):**

```jsx
import { debounce } from 'lodash'

const debouncedSearch = useMemo(
  () => debounce((value) => setSearchTerm(value), 300),
  []
)

// En input:
onChange={(e) => debouncedSearch(e.target.value)}
```

**Beneficio:** Reduce filtrados durante escritura

---

## 🐛 Debugging y Troubleshooting

### Error: "CryptoJS is not defined"
**Causa:** Falta importar crypto-js en adminService.js
**Solución:** 
```javascript
import CryptoJS from 'crypto-js'
```

---

### Error: "Cannot read property 'toDate' of undefined"
**Causa:** Simpatizante sin campo `createdAt`
**Solución en generateTrendData:**
```javascript
if (s.createdAt && s.createdAt.toDate) {
  const createdDate = s.createdAt.toDate()
  // ... resto del código
}
```

---

### Gráficos no renderizan
**Posibles causas:**
1. `data` es undefined → Verificar que `stats?.trend` exista
2. Formato de datos incorrecto → Validar estructura de objetos
3. Recharts no instalado → Verificar `npm list recharts`

**Debug:**
```jsx
console.log('Stats:', stats)
console.log('Trend data:', stats?.trend)
```

---

### PDF genera páginas en blanco
**Causa:** Elemento no encontrado o muy grande
**Solución:**
1. Verificar que `elementId` corresponda al id correcto
2. Ajustar escala de html2canvas (reducir de 2 a 1.5)
3. Simplificar contenido del elemento

---

## 📦 Dependencias y Versiones

```json
{
  "recharts": "^2.x.x",          // Gráficos React
  "papaparse": "^5.x.x",          // Parser CSV
  "jspdf": "^2.x.x",              // Generación PDF
  "html2canvas": "^1.x.x",        // Captura HTML
  "crypto-js": "^4.x.x"           // Hash passwords
}
```

**Instalación:**
```bash
npm install recharts papaparse jspdf html2canvas crypto-js
```

---

## 🔐 Consideraciones de Seguridad

### 1. Datos Sensibles en Exportación
- ❌ NO exportar contraseñas (ya filtrado en backend)
- ❌ NO incluir tokens o credenciales
- ✅ Validar permisos de usuario antes de exportar
- ✅ Registrar acciones de exportación (futura implementación)

### 2. XSS en Nombres/Campos
- Los datos provienen de Firestore (ya validados)
- React escapa automáticamente texto en JSX
- Recharts también sanitiza datos

### 3. CORS en html2canvas
- `useCORS: true` permite imágenes externas
- Asegurarse que imágenes tengan headers CORS correctos

---

## 🚀 Mejoras Futuras Sugeridas

### Alta Prioridad
1. **Filtros de fecha en gráficos**
   - Selector de rango (7/30/90 días)
   - Comparación período anterior

2. **Caché de estadísticas**
   - Redis/localStorage para stats
   - Revalidar cada 5 minutos

3. **Descarga en background**
   - Service Worker para PDFs grandes
   - Progress bar durante generación

### Media Prioridad
4. **Gráficos adicionales**
   - Pie chart de estados
   - Heat map de provincias
   - Sparklines en cards

5. **Exportación avanzada**
   - XLSX con múltiples hojas
   - Plantillas personalizadas PDF
   - Envío por email

6. **Dashboard en tiempo real**
   - WebSockets para actualizaciones live
   - Notificaciones de nuevos registros

### Baja Prioridad
7. **Logs de auditoría**
   - Registrar todas las exportaciones
   - Historial de cambios
   - Compliance GDPR/Ley de Datos

8. **Mapa interactivo**
   - react-leaflet
   - GeoJSON de RD
   - Clusters por provincia

---

## 📚 Referencias

### Documentación Oficial
- Recharts: https://recharts.org/en-US/api
- PapaParse: https://www.papaparse.com/docs
- jsPDF: https://github.com/parallax/jsPDF
- html2canvas: https://html2canvas.hertzen.com/

### Recursos Útiles
- Colores accesibles: https://colorbrewer2.org/
- Patrones de gráficos: https://www.data-to-viz.com/
- D3 Gallery: https://observablehq.com/@d3/gallery

---

## 👥 Contribuidores

- **Fecha de implementación:** 25 de Noviembre, 2025
- **Versión:** 1.0.0
- **Última actualización:** 25/11/2025

---

## 📝 Changelog

### v1.0.0 (25/11/2025)
- ✅ Implementación inicial de 3 gráficos
- ✅ Exportación CSV y PDF
- ✅ Integración con AdminDashboard
- ✅ Estilos responsive
- ✅ Documentación completa

### Próximas versiones
- v1.1.0: Filtros avanzados
- v1.2.0: Mapa interactivo
- v2.0.0: Dashboard en tiempo real

---

**Fin de Notas Técnicas**
