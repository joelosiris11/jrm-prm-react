import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#4A90E2', '#50C878', '#FFB74D', '#E57373', '#BA68C8', '#4DB6AC', '#FF8A65', '#9575CD']

export default function ProvinciaDistribution({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-card">
        <h3>Distribución por Provincia</h3>
        <div className="chart-empty">No hay datos disponibles</div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>Simpatizantes por Provincia</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            dataKey="provincia" 
            stroke="#666" 
            fontSize={11}
            angle={-45}
            textAnchor="end"
            height={100}
          />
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
          <Bar dataKey="cantidad" name="Simpatizantes" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
