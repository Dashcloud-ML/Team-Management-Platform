/**
 * PDF EXPORT with jsPDF + autotable.
 *
 * PERFORMANCE NOTE: jsPDF is heavy (~350 KB), so we import() it ONLY
 * when the user clicks Export — dynamic import = the library never
 * loads for users who don't export. Same code-splitting idea as
 * lazy() routes, applied to a library.
 */
export async function exportPdf(filename, title, headers, rows) {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 18);
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 24);

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 30,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [58, 69, 184] },
  });

  doc.save(filename);
}
