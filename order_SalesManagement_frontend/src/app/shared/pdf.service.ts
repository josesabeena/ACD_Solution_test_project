
import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  /*   generateOrderPDF(order: any): void {
  
      const doc = new jsPDF('p', 'mm', 'a4');
  
      // PDF Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('ORDER DETAILS', 14, 20);
  
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
  
      // Order Header Details
      doc.text(`Order No: ${order.orderNo || ''}`, 14, 30);
      doc.text(`Order Date: ${order.orderDate || ''}`, 14, 36);
      doc.text(`Account: ${order.accountName || ''}`, 14, 42);
  
      // Calculate totals
      const totalAmount = order.items.reduce(
        (sum: number, x: any) => sum + Number(x.amount || 0), 0
      );
  
      const totalDiscount = order.items.reduce(
        (sum: number, x: any) => sum + Number(x.discount || 0), 0
      );
  
      const netTotal = totalAmount - totalDiscount;
  
      // Table data
      const tableData = order.items.map((item: any) => [
        item.itemName,
        item.uom,
        item.qty,
        this.formatAmount(item.price),
        this.formatAmount(item.amount),
        this.formatAmount(item.discount),
        this.formatAmount(item.total)
      ]);
  
      // Generate table
      autoTable(doc, {
        startY: 52,
  
        head: [[
          'Item',
          'UOM',
          'Qty',
          'Price',
          'Amount',
          'Discount',
          'Total'
        ]],
  
        body: tableData,
  
        theme: 'grid',
  
        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 4,
          lineColor: [210, 215, 220],
          lineWidth: 0.2,
          textColor: [30, 30, 30]
        },
  
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 10
        },
  
        columnStyles: {
          0: { cellWidth: 42 },
          1: { cellWidth: 20 },
          2: { cellWidth: 15, halign: 'right' },
          3: { cellWidth: 27, halign: 'right' },
          4: { cellWidth: 27, halign: 'right' },
          5: { cellWidth: 27, halign: 'right' },
          6: { cellWidth: 27, halign: 'right' }
        },
  
        margin: {
          left: 14,
          right: 14
        }
      });
  
      // Get table ending position
      const finalY = (doc as any).lastAutoTable.finalY;
  
      // Summary section
      const rightX = 196;
      const labelX = 145;
  
      let summaryY = finalY + 15;
  
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
  
      doc.text('Amount', labelX, summaryY);
      doc.text(this.formatAmount(totalAmount), rightX, summaryY, {
        align: 'right'
      });
  
      summaryY += 9;
  
      doc.text('Discount', labelX, summaryY);
      doc.text(this.formatAmount(totalDiscount), rightX, summaryY, {
        align: 'right'
      });
  
      // Divider
      summaryY += 8;
  
      doc.setDrawColor(190, 190, 190);
      doc.line(labelX, summaryY, rightX, summaryY);
  
      // Net Total
      summaryY += 13;
  
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
  
      doc.text('Net Total', labelX, summaryY);
      doc.text(this.formatAmount(netTotal), rightX, summaryY, {
        align: 'right'
      });
  
      // Save PDF
      // doc.save(`Order_${order.orderNo || 'Report'}.pdf`);
  
      // view pdf
      const pdfBlob = doc.output('blob');
  
      const pdfUrl = URL.createObjectURL(pdfBlob);
  
      window.open(pdfUrl, '_blank');
    } */


  /*   generateOrderPDF(order: any): void {
  
      const doc = new jsPDF('p', 'mm', 'a4');
  
      // PDF Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('ORDER DETAILS', 14, 20);
  
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
  
      // Order Header
      doc.text(`Order No: ${order.orderNo || ''}`, 14, 32);
  
      const orderDate = order.orderDate
        ? new Date(order.orderDate).toLocaleDateString('en-IN')
        : '';
  
      doc.text(`Order Date: ${orderDate}`, 14, 39);
      doc.text(`Order Type: ${order.orderType || ''}`, 14, 46);
      doc.text(`Account: ${order.accountName || ''}`, 14, 53);
  
      // doc.text(`Reference: ${order.reference || '-'}`, 14, 60);
      // doc.text(`Narration: ${order.narration || '-'}`, 14, 67);
  
      // Order Details
      const details = order.details || [];
  
      // Table Data
      const tableData = details.map((item: any, index: number) => [
        index + 1,
        item.itemCode || '',
        item.itemName || '',
        item.itemUOM || '',
        item.quantity || 0,
        this.formatAmount(item.unitPrice),
        this.formatAmount(item.itemAmount),
        this.formatAmount(item.discount),
        this.formatAmount(item.totalAmount)
      ]);
  
      // Generate Table
      autoTable(doc, {
  
        startY: 75,
  
        head: [[
          'S.No',
          'Code',
          'Item Name',
          'UOM',
          'Qty',
          'Price',
          'Amount',
          'Discount',
          'Total'
        ]],
  
        body: tableData,
  
        theme: 'grid',
  
        styles: {
          font: 'helvetica',
          fontSize: 8,
          cellPadding: 3,
          lineColor: [210, 215, 220],
          lineWidth: 0.2,
          textColor: [30, 30, 30]
        },
  
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 8
        },
  
        columnStyles: {
          0: { cellWidth: 10, halign: 'center' },
          1: { cellWidth: 19 },
          2: { cellWidth: 35 },
          3: { cellWidth: 13 },
          4: { cellWidth: 12, halign: 'right' },
          5: { cellWidth: 22, halign: 'right' },
          6: { cellWidth: 22, halign: 'right' },
          7: { cellWidth: 20, halign: 'right' },
          8: { cellWidth: 22, halign: 'right' }
        },
  
        margin: {
          left: 14,
          right: 14,
          bottom: 20
        }
      });
  
      // Summary
      const finalY = (doc as any).lastAutoTable.finalY;
  
      const labelX = 145;
      const rightX = 196;
  
      let summaryY = finalY + 15;
  
      const totalAmount = Number(order.itemAmount || 0);
      const totalDiscount = Number(order.discount || 0);
      const netTotal = Number(order.totalAmount || 0);
  
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
  
      doc.text('Total Amount', labelX, summaryY);
      doc.text(this.formatAmount(totalAmount), rightX, summaryY, {
        align: 'right'
      });
  
      summaryY += 8;
  
      doc.text('Total Discount', labelX, summaryY);
      doc.text(this.formatAmount(totalDiscount), rightX, summaryY, {
        align: 'right'
      });
  
      summaryY += 8;
  
      doc.setDrawColor(190, 190, 190);
      doc.line(labelX, summaryY, rightX, summaryY);
  
      summaryY += 10;
  
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
  
      doc.text('Net Total', labelX, summaryY);
      doc.text(this.formatAmount(netTotal), rightX, summaryY, {
        align: 'right'
      });
  
      // Save / Preview PDF
      const pdfBlob = doc.output('blob');
      const pdfUrl = URL.createObjectURL(pdfBlob);
  
      window.open(pdfUrl, '_blank');
  
    } */

  generateOrderPDF(order: any): void {

    const doc = new jsPDF('p', 'mm', 'a4');

    // PDF Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('ORDER DETAILS', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    // Order Header
    doc.text(`Order No: ${order.orderNo || ''}`, 14, 32);

    const orderDate = order.orderDate
      ? new Date(order.orderDate).toLocaleDateString('en-IN')
      : '';

    doc.text(`Order Date: ${orderDate}`, 14, 39);
    doc.text(`Order Type: ${order.orderType || ''}`, 14, 46);
    doc.text(`Account: ${order.accountName || ''}`, 14, 53);

    // doc.text(`Reference: ${order.reference || '-'}`, 14, 60);
    // doc.text(`Narration: ${order.narration || '-'}`, 14, 67);

    // Order Details
    const details = order.details || [];

    // Table Data
    const tableData = details.map((item: any, index: number) => [
      index + 1,
      item.itemCode || '',
      item.itemName || '',
      item.itemUOM || '',
      item.quantity || 0,
      this.formatAmount(item.unitPrice),
      this.formatAmount(item.itemAmount),
      this.formatAmount(item.discount),
      this.formatAmount(item.tax),
      this.formatAmount(item.totalAmount)
    ]);

    // Generate Table
    autoTable(doc, {

      startY: 75,

      head: [[
        'S.No',
        'Code',
        'Item Name',
        'UOM',
        'Qty',
        'Price',
        'Amount',
        'Discount',
        'Tax',
        'Total'
      ]],

      body: tableData,

      theme: 'grid',

      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 3,
        lineColor: [210, 215, 220],
        lineWidth: 0.2,
        textColor: [30, 30, 30]
      },

      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 8
      },

      columnStyles: {
        0: { cellWidth: 9, halign: 'center' },
        1: { cellWidth: 16 },
        2: { cellWidth: 30 },
        3: { cellWidth: 10 },
        4: { cellWidth: 10, halign: 'right' },
        5: { cellWidth: 19, halign: 'right' },
        6: { cellWidth: 20, halign: 'right' },
        7: { cellWidth: 19, halign: 'right' },
        8: { cellWidth: 19, halign: 'right' },
        9: { cellWidth: 21, halign: 'right' }
      },

      margin: {
        left: 14,
        right: 14,
        bottom: 20
      }
    });

    // Summary
    // Summary
    const finalY = (doc as any).lastAutoTable.finalY;

    const labelX = 135;
    const rightX = 196;

    let summaryY = finalY + 15;

    // Calculate totals from order details
    const totalAmount = details.reduce(
      (sum: number, item: any) =>
        sum + Number(item.itemAmount || (item.quantity * item.unitPrice) || 0),
      0
    );

    const totalDiscount = details.reduce(
      (sum: number, item: any) =>
        sum + Number(item.discount || 0),
      0
    );

    const netTotal = details.reduce(
      (sum: number, item: any) =>
        sum + Number(
          item.totalAmount ??
          (Number(item.itemAmount || 0) - Number(item.discount || 0))
        ),
      0
    );

    const taxAmount = details.reduce(
      (sum: number, item: any) =>
        sum + Number(item.itemTax ?? item.tax ?? 0),
      0
    );

    const payable = netTotal + taxAmount;

    // Summary styling
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    doc.text('Amount', labelX, summaryY);
    doc.text(this.formatAmount(totalAmount), rightX, summaryY, {
      align: 'right'
    });

    summaryY += 8;

    doc.text('Discount', labelX, summaryY);
    doc.text(this.formatAmount(totalDiscount), rightX, summaryY, {
      align: 'right'
    });

    summaryY += 8;

    doc.setDrawColor(190, 190, 190);
    doc.line(labelX, summaryY, rightX, summaryY);

    summaryY += 8;

    doc.setFont('helvetica', 'bold');

    doc.text('Net Total', labelX, summaryY);
    doc.text(this.formatAmount(netTotal), rightX, summaryY, {
      align: 'right'
    });

    summaryY += 8;

    doc.setFont('helvetica', 'normal');

    doc.text('Tax', labelX, summaryY);
    doc.text(this.formatAmount(taxAmount), rightX, summaryY, {
      align: 'right'
    });

    summaryY += 8;

    doc.setDrawColor(190, 190, 190);
    doc.line(labelX, summaryY, rightX, summaryY);

    summaryY += 9;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);

    doc.text('Payable', labelX, summaryY);
    doc.text(this.formatAmount(payable), rightX, summaryY, {
      align: 'right'
    });

    // Save / Preview PDF
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);

    window.open(pdfUrl, '_blank');

  }
  private formatAmount(value: number): string {
    return Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}
