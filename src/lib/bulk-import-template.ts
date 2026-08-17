import * as XLSX from 'xlsx';
import { ImportValidationRow } from './bulk-import-parser';

export const TEMPLATE_COLUMNS = [
  'Product Name',
  'Category',
  'Details',
  'Price',
  'Discount',
];

export function downloadExcelTemplate(): void {
  const sampleData = [
    {
      'Product Name': '[EXAMPLE] Peacock Feather Sparkler',
      'Category': 'Sparklers',
      'Details': 'Sample row for reference. Premium eco-friendly handheld sparklers producing vibrant golden crackles.',
      'Price': 250,
      'Discount': '10%',
    },
    {
      'Product Name': 'Multi-Shot Sky Symphony 30',
      'Category': 'Aerial Shots',
      'Details': '30-shot high altitude multi-color aerial cake displaying brilliant palm tree bursts.',
      'Price': 1450,
      'Discount': 100,
    },
    {
      'Product Name': 'Flower Pots Big',
      'Category': 'Flower Pots',
      'Details': 'Traditional conical fountain emitting a golden shower of sparkling lights.',
      'Price': 420,
      'Discount': 0,
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData, { header: TEMPLATE_COLUMNS });
  
  // Auto-fit column widths
  worksheet['!cols'] = TEMPLATE_COLUMNS.map((col) => ({
    wch: Math.max(col.length + 5, 25),
  }));

  // Instructions Sheet
  const instructionsData = [
    { 'Section': 'KANNA PYRO PARK — OFFICIAL PRODUCT IMPORT INSTRUCTIONS', 'Details': '' },
    { 'Section': 'Required Fields', 'Details': 'Product Name, Category, Price' },
    { 'Section': 'Optional Fields', 'Details': 'Details, Discount' },
    { 'Section': 'Category Behavior', 'Details': 'Category names resolve dynamically against active categories in public.categories. Unknown categories will be flagged for resolution.' },
    { 'Section': 'Product Images', 'Details': 'Images are NOT included in Excel. Images are uploaded manually via Admin Product Create/Edit (Max 2 images per product, auto-optimized to ~100 KB).' },
    { 'Section': 'Stock & Availability', 'Details': 'Stock levels and availability status are managed directly through the Admin Inventory & Product Management screens.' },
  ];
  const instructionsSheet = XLSX.utils.json_to_sheet(instructionsData);
  instructionsSheet['!cols'] = [{ wch: 45 }, { wch: 80 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Products Import Template');
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Import Instructions');

  XLSX.writeFile(workbook, 'Kanna_Pyro_Parks_Product_Import_Template.xlsx');
}

export function downloadErrorReport(failedRows: ImportValidationRow[]): void {
  if (failedRows.length === 0) return;

  const errorReportData = failedRows.map((row) => ({
    'Row Number': row.rowNumber,
    'Product Name': row.name || 'N/A',
    'Category': row.category || 'N/A',
    'Price': row.price || 'N/A',
    'Status': row.statusLabel,
    'Error Details': row.errorMessage || 'Invalid data formatting',
    'Suggested Fix': row.suggestedFix || 'Correct row formatting and re-upload',
  }));

  const worksheet = XLSX.utils.json_to_sheet(errorReportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Import Error Report');

  XLSX.writeFile(workbook, 'Kanna_Product_Import_Error_Report.xlsx');
}
