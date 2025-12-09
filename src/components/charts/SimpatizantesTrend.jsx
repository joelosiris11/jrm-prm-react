import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function SimpatizantesTrend({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-card">
        <h3>Tendencia de Simpatizantes</h3>
        <div className="chart-empty">No hay datos disponibles</div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>Tendencia de Nuevos Simpatizantes</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="fecha" stroke="#666" fontSize={12} />
          <YAxis stroke="#666" fontSize={12} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #ddd',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="cantidad" 
            stroke="#4A90E2" 
            strokeWidth={3}
            dot={{ fill: '#4A90E2', r: 4 }}
            activeDot={{ r: 6 }}
            name="Nuevos Simpatizantes"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
