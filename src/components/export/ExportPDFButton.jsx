import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export default function ExportPDFButton({ 
  elementId, 
  filename = 'admin-report.pdf', 
  label = 'Exportar PDF',
  loading = false 
}) {
  const handleExport = async () => {
    if (loading) return

    const element = document.getElementById(elementId)
    if (!element) {
      alert('No se encontró el contenido para exportar')
      return
    }

    try {
      // Mostrar indicador de carga
      const originalContent = element.style.display
      
      // Capturar el elemento
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'pt', 'a4')
      
      const imgProps = pdf.getImageProperties(imgData)
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
      
      // Si el contenido es muy largo, dividir en páginas
      const pageHeight = pdf.internal.pageSize.getHeight()
      let heightLeft = pdfHeight
      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
        heightLeft -= pageHeight
      }

      pdf.save(filename)
    } catch (error) {
      console.error('Error al generar PDF:', error)
      alert('Error al generar el archivo PDF')
    }
  }

  return (
    <button 
      className="modern-btn modern-btn-outline" 
      onClick={handleExport}
      disabled={loading}
      title={label}
      style={{ borderColor: '#EF4444', color: '#EF4444' }}
    >
      <i className="fas fa-file-pdf"></i> {label}
    </button>
  )
}
