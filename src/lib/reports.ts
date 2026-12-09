import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
export function exportExcel(name: string, rows: (string | number)[][]) {
 const book=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(rows),'Attendix'); XLSX.writeFile(book,`${name}.xlsx`);
}
export function exportPdf(name: string, rows: (string | number)[][]) {
 const doc=new jsPDF({orientation:'landscape'}); doc.text('ATTENDIX | Attendance report',14,15); autoTable(doc,{head:rows.slice(0,1),body:rows.slice(1),startY:22}); doc.save(`${name}.pdf`);
}
