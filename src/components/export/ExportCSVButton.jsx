import Papa from 'papaparse'

export default function ExportCSVButton({ data, filename = 'admin-data.csv', label = 'Exportar CSV' }) {
  const handleExport = () => {
    if (!data || data.length === 0) {
      alert('No hay datos para exportar')
      return
    }

    try {
      const csv = Papa.unparse(data)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error al exportar CSV:', error)
      alert('Error al generar el archivo CSV')
    }
  }

  return (
    <button 
      className="modern-btn modern-btn-success" 
      onClick={handleExport}
      title={label}
    >
      <i className="fas fa-file-csv"></i> {label}
    </button>
  )
}
