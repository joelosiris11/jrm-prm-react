import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

const FUNNEL_COLORS = {
  'Pendiente': '#FFB74D',
  'Llamado': '#4A90E2',
  'Confirmado': '#50C878',
  'No Contesta': '#E57373'
}

export default function ConversionFunnel({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-card">
        <h3>Embudo de Conversión</h3>
        <div className="chart-empty">No hay datos disponibles</div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>Estado de Gestión de Simpatizantes</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis type="number" stroke="#666" fontSize={12} />
          <YAxis dataKey="estado" type="category" stroke="#666" fontSize={12} width={100} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #ddd',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          />
          <Legend />
          <Bar dataKey="cantidad" name="Cantidad" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={FUNNEL_COLORS[entry.estado] || '#999'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
