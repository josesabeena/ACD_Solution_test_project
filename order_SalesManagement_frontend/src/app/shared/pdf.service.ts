
import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  generateOrderPDF(order: any): void {

    const doc = new jsPDF('p', 'mm', 'a4');

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const margin = 12;

    // ----------------------------------
    // COLOR THEME
    // ----------------------------------

    const headerColor: [number, number, number] = [197, 212, 223];
    const borderColor: [number, number, number] = [110, 125, 135];
    const textColor: [number, number, number] = [30, 37, 43];

    // ----------------------------------
    // PDF TITLE
    // ----------------------------------

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(...textColor);

    const invoiceTitle = `${order.orderType || ''} Invoice`;

    doc.text(invoiceTitle, pageWidth / 2, 17, {
      align: 'center'
    });

    // ----------------------------------
    // ORDER DATE
    // ----------------------------------

    const orderDate = order.orderDate
      ? new Date(order.orderDate)
        .toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
        .replace(/ /g, '-')
      : '';

    // ----------------------------------
    // ORDER HEADER INFORMATION
    // ----------------------------------

    autoTable(doc, {

      startY: 22,

      margin: {
        left: margin,
        right: margin
      },

      body: [
        [
          'Order No.',
          order.orderNo || '',
          'Order Date',
          orderDate
        ],
        [
          'Order Type',
          order.orderType || '',
          'Account',
          order.accountName || ''
        ]
      ],

      theme: 'grid',

      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: {
          top: 1.5,
          bottom: 1.5,
          left: 2,
          right: 2
        },
        lineColor: borderColor,
        lineWidth: 0.2,
        textColor: textColor,
        minCellHeight: 7,
        valign: 'middle'
      },

      columnStyles: {
        0: {
          cellWidth: 30,
          fillColor: headerColor,
          fontStyle: 'bold'
        },
        1: {
          cellWidth: 62
        },
        2: {
          cellWidth: 30,
          fillColor: headerColor,
          fontStyle: 'bold'
        },
        3: {
          cellWidth: 64
        }
      }

    });

    // ----------------------------------
    // ITEM DETAILS
    // ----------------------------------

    const details = order.details || [];

    const tableData = details.map((item: any, index: number) => [

      index + 1,
      item.itemCode || '',
      item.itemName || '',
      item.itemUOM || '',
      Number(item.quantity || 0).toFixed(3),
      this.formatAmount(item.unitPrice),

      this.formatAmount(
        item.itemAmount ??
        (Number(item.quantity || 0) * Number(item.unitPrice || 0))
      ),

      this.formatAmount(item.discount),
      this.formatAmount(item.tax ?? item.itemTax),
      this.formatAmount(item.totalAmount)

    ]);

    const itemStartY = (doc as any).lastAutoTable.finalY + 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...textColor);

    doc.text('Item Details :', margin, itemStartY);

    autoTable(doc, {

      startY: itemStartY + 2,

      margin: {
        left: margin,
        right: margin,
        bottom: 20
      },

      head: [[
        'Sl.',
        'Code',
        'Description',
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
        fontSize: 7,
        cellPadding: {
          top: 1.5,
          bottom: 1.5,
          left: 2,
          right: 2
        },
        lineColor: borderColor,
        lineWidth: 0.2,
        textColor: textColor,
        minCellHeight: 6,
        valign: 'middle',
        overflow: 'linebreak'
      },

      headStyles: {
        fillColor: headerColor,
        textColor: textColor,
        fontStyle: 'bold',
        halign: 'center',
        fontSize: 7,
        minCellHeight: 7
      },

      columnStyles: {

        0: { cellWidth: 9, halign: 'center' },
        1: { cellWidth: 19, halign: 'center' },
        2: { cellWidth: 39, halign: 'left' },
        3: { cellWidth: 12, halign: 'center' },
        4: { cellWidth: 11, halign: 'right' },
        5: { cellWidth: 20, halign: 'right' },
        6: { cellWidth: 20, halign: 'right' },
        7: { cellWidth: 18, halign: 'right' },
        8: { cellWidth: 17, halign: 'right' },
        9: { cellWidth: 21, halign: 'right' }

      }

    });

    // ----------------------------------
    // CALCULATE TOTALS
    // ----------------------------------

    const totalAmount = details.reduce(
      (sum: number, item: any) =>
        sum + Number(
          item.itemAmount ??
          (Number(item.quantity || 0) * Number(item.unitPrice || 0))
        ),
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
        sum + Number(item.tax ?? item.itemTax ?? 0),
      0
    );

    const payable = netTotal + taxAmount;

    // ----------------------------------
    // SUMMARY SECTION
    // ----------------------------------

    let summaryY = (doc as any).lastAutoTable.finalY + 5;

    if (summaryY + 65 > pageHeight - 20) {
      doc.addPage();
      summaryY = 20;
    }

    const summaryWidth = 72;
    const summaryX = pageWidth - margin - summaryWidth;

    autoTable(doc, {

      startY: summaryY,

      margin: {
        left: summaryX,
        right: margin
      },

      tableWidth: summaryWidth,

      body: [
        ['Amount', this.formatAmount(totalAmount)],
        ['Less: Discount', this.formatAmount(totalDiscount)],
        ['Net Total', this.formatAmount(netTotal)],
        ['Tax', this.formatAmount(taxAmount)],
        ['PAYABLE', this.formatAmount(payable)]
      ],

      theme: 'grid',

      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: {
          top: 1.5,
          bottom: 1.5,
          left: 2,
          right: 2
        },
        lineColor: borderColor,
        lineWidth: 0.2,
        textColor: textColor,
        minCellHeight: 6,
        valign: 'middle'
      },

      columnStyles: {
        0: {
          cellWidth: 37,
          halign: 'left'
        },
        1: {
          cellWidth: 35,
          halign: 'right',
          fontStyle: 'bold'
        }
      },

      didParseCell: (data: any) => {

        // Net Total
        if (data.row.index === 2) {
          data.cell.styles.fillColor = [237, 242, 245];
          data.cell.styles.fontStyle = 'bold';
        }

        // Payable
        if (data.row.index === 4) {
          data.cell.styles.fillColor = headerColor;
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fontSize = 9;
          data.cell.styles.minCellHeight = 8;
        }

      }

    });

    // ----------------------------------
    // SIGNATURE SECTION
    // ----------------------------------

    let signatureY = (doc as any).lastAutoTable.finalY + 15;

    if (signatureY + 12 > pageHeight - 20) {
      doc.addPage();
      signatureY = 25;
    }

    const leftSignatureX = margin;
    const rightSignatureX = pageWidth - margin - 65;

    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.3);

    // Authorized Signature

    /* doc.line(
      leftSignatureX,
      signatureY,
      leftSignatureX + 65,
      signatureY
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...textColor);

    doc.text(
      'Authorized Signature',
      leftSignatureX + 32.5,
      signatureY + 5,
      { align: 'center' }
    );

    // Customer Signature

    doc.line(
      rightSignatureX,
      signatureY,
      rightSignatureX + 65,
      signatureY
    );

    doc.text(
      'Customer Signature',
      rightSignatureX + 32.5,
      signatureY + 5,
      { align: 'center' }
    );
 */
    // ----------------------------------
    // FOOTER - ALL PAGES
    // ----------------------------------

    /* const pageCount = doc.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {

      doc.setPage(i);

      doc.setDrawColor(...borderColor);
      doc.setLineWidth(0.2);

      doc.line(
        margin,
        pageHeight - 12,
        pageWidth - margin,
        pageHeight - 12
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(80, 80, 80);

      doc.text(
        `Order No: ${order.orderNo || ''}`,
        margin,
        pageHeight - 7
      );

      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - margin,
        pageHeight - 7,
        { align: 'right' }
      );

    } */

    // ----------------------------------
    // PDF PREVIEW
    // ----------------------------------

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
