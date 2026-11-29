import { Injectable } from '@angular/core';
import { OrderItem } from '../models/product.model';

const FONT_PATH = 'fonts/NotoSans-Greek.ttf';
const FONT_NAME = 'NotoSansGreek';
const PAGE_MARGIN = 16;

@Injectable({ providedIn: 'root' })
export class OrderPdfService {
  async createOrderPdf(items: OrderItem[]): Promise<Blob> {
    if (items.length === 0) {
      throw new Error('Η παραγγελία δεν περιέχει προϊόντα.');
    }

    const fontResponse = await fetch(FONT_PATH);
    if (!fontResponse.ok) {
      throw new Error('Δεν ήταν δυνατή η φόρτωση της γραμματοσειράς PDF.');
    }
    const fontData = await fontResponse.arrayBuffer();

    const { jsPDF } = await import('jspdf');
    const document = new jsPDF({ unit: 'mm', format: 'a4' });
    document.addFileToVFS('NotoSansGreek.ttf', toBase64(fontData));
    document.addFont('NotoSansGreek.ttf', FONT_NAME, 'normal');
    document.setFont(FONT_NAME, 'normal');

    const pageWidth = document.internal.pageSize.getWidth();
    const pageHeight = document.internal.pageSize.getHeight();
    const productColumnWidth = pageWidth - PAGE_MARGIN * 2 - 68;
    let y = PAGE_MARGIN;

    const addHeader = (): void => {
      document.setTextColor(43, 25, 15);
      document.setFontSize(19);
      document.text('LANGANO', PAGE_MARGIN, y);
      y += 9;
      document.setTextColor(56, 35, 23);
      document.setFontSize(14);
      document.text('Παραγγελία προϊόντων', PAGE_MARGIN, y);
      y += 7;
      document.setFontSize(9);
      document.setTextColor(125, 99, 78);
      document.text(
        `Ημερομηνία: ${new Intl.DateTimeFormat('el-GR').format(new Date())}`,
        PAGE_MARGIN,
        y,
      );
      y += 10;

      document.setFillColor(43, 25, 15);
      document.rect(PAGE_MARGIN, y, pageWidth - PAGE_MARGIN * 2, 9, 'F');
      document.setTextColor(255, 255, 255);
      document.setFontSize(9);
      document.text('Προϊόν', PAGE_MARGIN + 3, y + 6);
      document.text('Κιβώτια', pageWidth - PAGE_MARGIN - 43, y + 6, { align: 'center' });
      document.text('Τεμάχια', pageWidth - PAGE_MARGIN - 13, y + 6, { align: 'center' });
      y += 9;
      document.setTextColor(56, 35, 23);
      document.setFontSize(9);
    };

    addHeader();
    for (const [index, item] of items.entries()) {
      const productName = item.productName.toLocaleUpperCase('el-GR');
      const nameLines = document.splitTextToSize(productName, productColumnWidth);
      const rowHeight = Math.max(10, nameLines.length * 5 + 4);
      if (y + rowHeight > pageHeight - PAGE_MARGIN - 10) {
        document.addPage();
        y = PAGE_MARGIN;
        addHeader();
      }

      if (index % 2 === 0) {
        document.setFillColor(255, 247, 235);
        document.rect(PAGE_MARGIN, y, pageWidth - PAGE_MARGIN * 2, rowHeight, 'F');
      }
      document.text(nameLines, PAGE_MARGIN + 3, y + 6);
      document.text(
        item.packageQuantity > 0 ? String(item.packageQuantity) : '—',
        pageWidth - PAGE_MARGIN - 43,
        y + 6,
        { align: 'center' },
      );
      document.text(
        item.unitQuantity > 0 ? String(item.unitQuantity) : '—',
        pageWidth - PAGE_MARGIN - 13,
        y + 6,
        { align: 'center' },
      );
      y += rowHeight;
    }

    document.setDrawColor(226, 198, 164);
    document.line(PAGE_MARGIN, y + 3, pageWidth - PAGE_MARGIN, y + 3);
    document.setFontSize(8);
    document.setTextColor(125, 99, 78);
    document.text('Langano Espresso Bar', PAGE_MARGIN, y + 9);

    for (let page = 1; page <= document.getNumberOfPages(); page += 1) {
      document.setPage(page);
      document.text(
        `${page} / ${document.getNumberOfPages()}`,
        pageWidth - PAGE_MARGIN,
        pageHeight - 8,
        { align: 'right' },
      );
    }

    return document.output('blob');
  }
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}
