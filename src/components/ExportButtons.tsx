import React from 'react';
import * as XLSX from 'xlsx';
import { FileSpreadsheet, FileText } from 'lucide-react';

interface ExportButtonsProps {
  filename: string;
  rows: Record<string, unknown>[];
  sheetName?: string;
}

export default function ExportButtons({ filename, rows, sheetName = 'Sheet1' }: ExportButtonsProps) {
  const handleExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Message: 'No records' }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  const handlePdf = () => {
    window.print();
  };

  return (
    <div className="no-print flex items-center gap-2">
      <button
        onClick={handleExcel}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
      >
        <FileSpreadsheet className="h-3.5 w-3.5" />
        Excel
      </button>
      <button
        onClick={handlePdf}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
      >
        <FileText className="h-3.5 w-3.5" />
        PDF
      </button>
    </div>
  );
}
