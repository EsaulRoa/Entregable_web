import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Servicio para la generación de reportes y documentos PDF.
 */
export const reportService = {
  
  /**
   * Genera un ticket de venta en formato PDF optimizado para impresoras térmicas (80mm).
   * @param sale Objeto de la venta con sus ítems y totales.
   */
  generateSaleTicket: (sale: any) => {
    // Validación de seguridad para evitar errores si los datos no cargaron
    if (!sale || (!sale.sale_items && !sale.items)) {
      console.error("Los datos de la venta están incompletos para generar el ticket", sale);
      alert("No se pudo generar el ticket: Datos incompletos");
      return;
    }

    // Normalizar items (Sequelize usa sale_items, pero a veces manejamos items)
    const itemsToPrint = sale.sale_items || sale.items;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, 150] 
    });

    // --- ENCABEZADO ---
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('NOVA SALUD', 40, 10, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Farmacia y Botica Especializada', 40, 15, { align: 'center' });
    doc.text('RUC: 20123456789', 40, 19, { align: 'center' });
    doc.text('Calle Salud 123 - Lima, Perú', 40, 23, { align: 'center' });
    doc.text('--------------------------------------------------', 40, 27, { align: 'center' });

    // --- INFO VENTA ---
    doc.setFont('helvetica', 'bold');
    doc.text(`TICKET DE VENTA: #00${sale.id}`, 5, 33);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${new Date(sale.fecha || Date.now()).toLocaleString()}`, 5, 37);
    doc.text(`Atendido por: ${sale.user?.username || 'Sistema'}`, 5, 41);
    doc.text('--------------------------------------------------', 40, 45, { align: 'center' });

    // --- DETALLE DE PRODUCTOS ---
    const tableData = itemsToPrint.map((item: any) => [
      item.product?.nombre || 'Producto',
      item.cantidad,
      `S/ ${Number(item.precio_unitario).toFixed(2)}`,
      `S/ ${(item.cantidad * item.precio_unitario).toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: 48,
      head: [['Prod', 'Cant', 'Precio', 'Total']],
      body: tableData,
      theme: 'plain',
      styles: { fontSize: 7, cellPadding: 1 },
      headStyles: { fontStyle: 'bold' },
      margin: { left: 5, right: 5 }
    });

    // --- TOTALES ---
    const finalY = (doc as any).lastAutoTable.finalY + 5;
    doc.text('--------------------------------------------------', 40, finalY, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL A PAGAR: S/ ${Number(sale.total).toFixed(2)}`, 5, finalY + 7);

    // --- PIE DE PÁGINA ---
    doc.setFontSize(7);
    doc.setFont('helvetica', 'italic');
    doc.text('¡Gracias por su confianza!', 40, finalY + 15, { align: 'center' });
    doc.text('Conserve su ticket para cualquier reclamo.', 40, finalY + 19, { align: 'center' });

    // Descargar el PDF
    doc.save(`Ticket_NovaSalud_${sale.id}.pdf`);
  }
};
