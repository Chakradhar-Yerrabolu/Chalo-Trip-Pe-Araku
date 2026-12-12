import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function exportExecutivePdf(
  reportRoot: HTMLElement,
  filenamePrefix = 'chalo-trip-pe-araku-executive-summary'
): Promise<void> {
  const pageElements = Array.from(
    reportRoot.querySelectorAll<HTMLElement>('[data-pdf-page]')
  );

  if (pageElements.length === 0) {
    throw new Error('No PDF report pages found to export.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const usableWidth = pdfWidth - margin * 2;
  const usableHeight = pdfHeight - margin * 2;

  for (let i = 0; i < pageElements.length; i++) {
    const pageEl = pageElements[i];
    const canvas = await html2canvas(pageEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      onclone: (clonedDoc) => {
        // Remove Tailwind v4 stylesheets in the cloned document to avoid oklch() CSS parser errors,
        // since PdfReportRenderer uses 100% explicit hex/rgb inline styles.
        const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
        styles.forEach((node) => node.remove());
        clonedDoc.documentElement.style.backgroundColor = '#ffffff';
        clonedDoc.documentElement.style.color = '#0f172a';
        clonedDoc.body.style.backgroundColor = '#ffffff';
        clonedDoc.body.style.color = '#0f172a';
        clonedDoc.body.style.fontFamily =
          '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      },
    });

    const imgData = canvas.toDataURL('image/png', 0.95);
    const ratio = Math.min(usableWidth / canvas.width, usableHeight / canvas.height);
    const drawWidth = canvas.width * ratio;
    const drawHeight = canvas.height * ratio;

    if (i > 0) {
      pdf.addPage();
    }

    pdf.addImage(imgData, 'PNG', margin, margin, drawWidth, drawHeight);
  }

  const stamp = new Date().toISOString().slice(0, 10);
  pdf.save(`${filenamePrefix}-${stamp}.pdf`);
}
