'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { 
  UploadCloud, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Trash2, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  Check, 
  AlertCircle,
  Info,
  SlidersHorizontal,
  FolderSync
} from 'lucide-react';
import { downloadExcelTemplate, downloadErrorReport } from '@/lib/bulk-import-template';
import { 
  readSpreadsheetFile, 
  autoSuggestMapping, 
  validateImportRows, 
  ParseResult, 
  TARGET_FIELDS, 
  ImportValidationRow 
} from '@/lib/bulk-import-parser';
import { ProductItem } from '@/lib/products-store';
import { createProduct, updateProduct, fetchCategories, fetchProducts, CategoryData } from '@/lib/products-service';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

type Step = 'upload' | 'mapping' | 'preview' | 'processing' | 'summary';
type DuplicateStrategy = 'skip' | 'update';
type FilterTab = 'all' | 'valid' | 'warning' | 'error' | 'duplicate';

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Workflow Steps: 'upload' -> 'mapping' -> 'preview' -> 'processing' -> 'summary'
  const [step, setStep] = useState<Step>('upload');
  
  // File State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  // Column Mapping State
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawJsonRows, setRawJsonRows] = useState<Record<string, any>[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, string>>({});
  const [availableDbCategories, setAvailableDbCategories] = useState<string[]>([]);

  // Parse Result & Validation State
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [duplicateStrategy, setDuplicateStrategy] = useState<DuplicateStrategy>('skip');
  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>('all');

  // Processing & Summary State
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingCurrentIndex, setProcessingCurrentIndex] = useState(0);
  const [summaryStats, setSummaryStats] = useState({
    total: 0,
    imported: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
  });

  useEffect(() => {
    async function loadCats() {
      try {
        const cats = await fetchCategories();
        if (cats && cats.length > 0) {
          setAvailableDbCategories(cats.map((c) => c.name));
        } else {
          setAvailableDbCategories(['Flower Pots', 'Sparklers', 'Rockets', 'Ground Chakkars', 'Aerial Shots', 'Sound Effects', 'String Crackers', 'Gift Boxes']);
        }
      } catch (err) {
        setAvailableDbCategories(['Flower Pots', 'Sparklers', 'Rockets', 'Ground Chakkars', 'Aerial Shots', 'Sound Effects', 'String Crackers', 'Gift Boxes']);
      }
    }
    if (isOpen) {
      loadCats();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handler: Select File
  const handleFileSelect = (file: File) => {
    setFileError(null);
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileName = file.name.toLowerCase();
    const isValidExt = validExtensions.some((ext) => fileName.endsWith(ext));

    if (!isValidExt) {
      setFileError('Unsupported file format. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Step 1 -> Step 2: Read Spreadsheet & Auto-Suggest Mappings
  const handleReadAndMapColumns = async () => {
    if (!selectedFile) return;
    setIsReading(true);
    setFileError(null);

    try {
      const { headers: detectedHeaders, rawJson } = await readSpreadsheetFile(selectedFile);

      if (detectedHeaders.length === 0 || rawJson.length === 0) {
        setFileError('The uploaded file appears to be empty or missing data rows.');
        setIsReading(false);
        return;
      }

      setHeaders(detectedHeaders);
      setRawJsonRows(rawJson);

      // Auto suggest mapping
      const suggested = autoSuggestMapping(detectedHeaders);
      setColumnMapping(suggested);
      setStep('mapping');
    } catch (err: any) {
      setFileError(`Failed to read file: ${err?.message || 'Invalid format'}`);
    } finally {
      setIsReading(false);
    }
  };

  // Check mapped required fields
  const mappedRequiredFields = TARGET_FIELDS.filter((f) => f.required).map((f) => {
    const isMapped = Object.values(columnMapping).includes(f.key);
    return { ...f, isMapped };
  });

  const allRequiredMapped = mappedRequiredFields.every((f) => f.isMapped);

  // Step 2 -> Step 3: Run Full Row Validation
  const handleProceedToPreview = async () => {
    if (!allRequiredMapped) return;
    setIsReading(true);

    try {
      const result = await validateImportRows(
        selectedFile?.name || 'import.xlsx',
        rawJsonRows,
        headers,
        columnMapping,
        categoryOverrides
      );
      setParseResult(result);
      setStep('preview');
    } catch (err: any) {
      setFileError(`Validation error: ${err?.message || 'Failed to validate rows'}`);
    } finally {
      setIsReading(false);
    }
  };

  // Update Category Override for Unresolved Categories
  const handleResolveCategory = async (unresolvedCat: string, targetCat: string) => {
    const updatedOverrides = { ...categoryOverrides, [unresolvedCat]: targetCat };
    setCategoryOverrides(updatedOverrides);

    if (parseResult) {
      const result = await validateImportRows(
        selectedFile?.name || 'import.xlsx',
        rawJsonRows,
        headers,
        columnMapping,
        updatedOverrides
      );
      setParseResult(result);
    }
  };

  // Step 3 -> Step 4: Execute Final Import
  const handleConfirmImport = async () => {
    if (!parseResult) return;
    setStep('processing');
    setProcessingProgress(0);

    const rowsToProcess = parseResult.rows.filter((r) => r.status !== 'error' && !r.isSample);
    const initialFailedCount = parseResult.rows.filter((r) => r.status === 'error').length;
    const totalCount = rowsToProcess.length;

    let importedCount = 0;
    let updatedCount = 0;
    let skippedCount = parseResult.sampleCount;
    let failedCount = initialFailedCount;

    // Fetch existing categories to get category_id
    let dbCategories: CategoryData[] = [];
    try {
      dbCategories = await fetchCategories();
    } catch (e) {}

    for (let i = 0; i < totalCount; i++) {
      const row = rowsToProcess[i];
      setProcessingCurrentIndex(i + 1);
      setProcessingProgress(Math.round(((i + 1) / totalCount) * 100));

      let categoryId: string | null = null;
      if (row.category && row.category.trim() !== '') {
        const cleanCat = row.category.trim().toLowerCase();
        const matchedCat = dbCategories.find(
          (c) => c.name.trim().toLowerCase() === cleanCat || c.slug.trim().toLowerCase() === cleanCat
        );
        if (matchedCat) {
          categoryId = matchedCat.id;
        }
      }

      if (row.isDuplicate) {
        if (duplicateStrategy === 'skip') {
          skippedCount++;
        } else {
          try {
            await updateProduct(row.id, {
              name: row.name,
              categoryId,
              description: row.description,
              price: row.price,
              stockQuantity: row.stockQuantity,
              existingImageUrls: row.images,
            });
            updatedCount++;
          } catch (err: any) {
            failedCount++;
            row.status = 'error';
            row.errorMessage = err?.message || 'Database update failed.';
          }
        }
      } else {
        try {
          await createProduct({
            name: row.name,
            categoryId,
            description: row.description,
            price: row.price,
            stockQuantity: row.stockQuantity,
            imageUrls: row.images,
          });
          importedCount++;
        } catch (err: any) {
          failedCount++;
          row.status = 'error';
          row.errorMessage = err?.message || 'Database insert failed.';
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 30));
    }

    setSummaryStats({
      total: parseResult.totalRows,
      imported: importedCount,
      updated: updatedCount,
      skipped: skippedCount,
      failed: failedCount,
    });

    setStep('summary');
  };

  // Reset Modal
  const handleReset = () => {
    setSelectedFile(null);
    setParseResult(null);
    setFileError(null);
    setHeaders([]);
    setRawJsonRows([]);
    setColumnMapping({});
    setStep('upload');
  };

  const handleFinish = () => {
    onImportComplete();
    onClose();
  };

  // Filtered Rows for Preview Table
  const displayRows = parseResult?.rows.filter((row) => {
    if (activeFilterTab === 'valid') return row.status === 'valid';
    if (activeFilterTab === 'warning') return row.status === 'warning' || row.isCategoryUnresolved;
    if (activeFilterTab === 'error') return row.status === 'error';
    if (activeFilterTab === 'duplicate') return row.isDuplicate;
    return true;
  }) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn font-noto select-none">
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Top Header Bar */}
        <div className="px-6 py-4 border-b border-gray-200/80 flex items-center justify-between bg-stone-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100/70 text-[#8C7318] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-gray-900 leading-tight">
                Bulk Import Products
              </h2>
              <p className="font-noto text-xs text-gray-400 font-light">
                Flexible Excel (.xlsx, .xls) and CSV (.csv) column mapping & catalogue import
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-stone-200/70 text-gray-400 hover:text-gray-700 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ================= STEP 1: UPLOAD ================= */}
          {step === 'upload' && (
            <div className="space-y-6">
              
              {/* Template Download Banner */}
              <div className="bg-gradient-to-r from-stone-900 to-stone-800 text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
                <div className="space-y-1 max-w-lg">
                  <span className="font-poppins text-[10px] font-bold text-[#D4A338] uppercase tracking-wider block">
                    RECOMMENDED EXCEL TEMPLATE
                  </span>
                  <h3 className="font-serif text-lg font-bold text-white">
                    Need an example Excel import layout?
                  </h3>
                  <p className="font-noto text-xs text-stone-300 font-light">
                    Download our sample Excel layout. Note: Your spreadsheet does NOT need to follow fixed column order or exact names!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={downloadExcelTemplate}
                  className="bg-[#C69C2C] hover:bg-[#B58B1E] text-white font-poppins font-semibold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2 shrink-0 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Template</span>
                </button>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-[#8C7318] hover:bg-amber-50/20 rounded-2xl p-8 sm:p-12 text-center transition-all cursor-pointer space-y-4"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />

                <div className="w-14 h-14 rounded-full bg-stone-100 text-[#8C7318] flex items-center justify-center mx-auto shadow-2xs">
                  <UploadCloud className="w-7 h-7" />
                </div>

                <div className="space-y-1">
                  <p className="font-poppins font-semibold text-sm text-gray-800">
                    Click to select Excel file or drag & drop here
                  </p>
                  <p className="font-noto text-xs text-gray-400">
                    Supported formats: Microsoft Excel (.xlsx, .xls) and CSV (.csv)
                  </p>
                </div>
              </div>

              {/* Selected File Card */}
              {selectedFile && (
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      {selectedFile.name.endsWith('.csv') ? 'CSV' : 'XLSX'}
                    </div>
                    <div>
                      <h4 className="font-poppins font-semibold text-xs text-gray-900 line-clamp-1">
                        {selectedFile.name}
                      </h4>
                      <p className="font-noto text-[11px] text-gray-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Ready to inspect columns
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-1.5 hover:bg-stone-200 text-gray-400 hover:text-red-600 rounded-lg transition-colors"
                    title="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* File Error Notification */}
              {fileError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2 animate-fadeIn">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}

            </div>
          )}

          {/* ================= STEP 2: COLUMN MAPPING ================= */}
          {step === 'mapping' && (
            <div className="space-y-6">
              
              {/* Mapping Status Header */}
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <SlidersHorizontal className="w-5 h-5 text-[#8C7318] shrink-0" />
                  <div>
                    <h3 className="font-poppins font-bold text-xs text-gray-900 uppercase tracking-wider">
                      MAP SPREADSHEET COLUMNS TO PRODUCT FIELDS
                    </h3>
                    <p className="font-noto text-xs text-gray-600 font-light">
                      We detected {headers.length} columns in your spreadsheet. Review and confirm which columns match our product fields.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-poppins font-bold">
                  {mappedRequiredFields.map((f) => (
                    <span
                      key={f.key}
                      className={`px-2.5 py-1 rounded-full text-[10px] flex items-center gap-1 ${
                        f.isMapped ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {f.isMapped ? <Check className="w-3 h-3 text-emerald-600" /> : <AlertCircle className="w-3 h-3 text-red-600" />}
                      <span>{f.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {!allRequiredMapped && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>
                    Missing required mappings: {mappedRequiredFields.filter((f) => !f.isMapped).map((f) => f.label).join(', ')}. Please assign a spreadsheet column to each required field.
                  </span>
                </div>
              )}

              {/* Mapping Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
                <table className="w-full text-left text-xs font-noto">
                  <thead className="bg-stone-100 font-poppins font-bold text-[10px] text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3">Spreadsheet Column Header</th>
                      <th className="px-4 py-3">Sample Value (Row 1)</th>
                      <th className="px-4 py-3">Mapped Product Field</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {headers.map((header) => {
                      const sampleVal = rawJsonRows[0]?.[header] ?? '';
                      const selectedKey = columnMapping[header] || 'ignore';
                      const isRequiredMatch = TARGET_FIELDS.find((f) => f.key === selectedKey && f.required);

                      return (
                        <tr key={header} className="hover:bg-stone-50/70 transition-colors">
                          <td className="px-4 py-3 font-poppins font-semibold text-gray-900">
                            {header}
                          </td>
                          <td className="px-4 py-3 text-gray-500 font-mono text-[11px] max-w-xs truncate">
                            {String(sampleVal) || <span className="text-gray-300 italic">(empty)</span>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <select
                                value={selectedKey}
                                onChange={(e) =>
                                  setColumnMapping({
                                    ...columnMapping,
                                    [header]: e.target.value,
                                  })
                                }
                                className={`w-full max-w-xs bg-white border rounded-lg px-3 py-1.5 text-xs font-poppins font-medium focus:outline-none focus:border-[#8C7318] ${
                                  isRequiredMatch
                                    ? 'border-emerald-300 text-emerald-900 bg-emerald-50/40'
                                    : selectedKey !== 'ignore'
                                    ? 'border-stone-300 text-gray-800'
                                    : 'border-stone-200 text-gray-400 bg-stone-50'
                                }`}
                              >
                                <option value="ignore">(Ignored / Unmapped Column)</option>
                                <optgroup label="Product Database Fields">
                                  {TARGET_FIELDS.map((field) => (
                                    <option key={field.key} value={field.key}>
                                      {field.label} {field.required ? '*' : ''}
                                    </option>
                                  ))}
                                </optgroup>
                              </select>

                              {isRequiredMatch && (
                                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* ================= STEP 3: VALIDATION PREVIEW ================= */}
          {step === 'preview' && parseResult && (
            <div className="space-y-6">
              
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-poppins">
                <div className="bg-stone-50 border border-stone-200 p-3.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Total Rows</span>
                  <span className="text-xl font-bold text-gray-900">{parseResult.totalRows}</span>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Valid
                  </span>
                  <span className="text-xl font-bold text-emerald-700">{parseResult.validCount}</span>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-amber-700 uppercase block flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Warnings
                  </span>
                  <span className="text-xl font-bold text-amber-700">{parseResult.warningCount}</span>
                </div>

                <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-red-700 uppercase block flex items-center justify-center gap-1">
                    <XCircle className="w-3 h-3" /> Errors
                  </span>
                  <span className="text-xl font-bold text-red-700">{parseResult.errorCount}</span>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl text-center col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold text-blue-700 uppercase block flex items-center justify-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Duplicates
                  </span>
                  <span className="text-xl font-bold text-blue-700">{parseResult.duplicateCount}</span>
                </div>
              </div>

              {/* Unresolved Category Resolution Card */}
              {parseResult.unresolvedCategories.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-poppins font-bold text-xs uppercase">
                    <FolderSync className="w-4 h-4 text-[#8C7318]" />
                    <span>UNRESOLVED CATEGORIES DETECTED ({parseResult.unresolvedCategories.length})</span>
                  </div>
                  <p className="font-noto text-xs text-amber-800">
                    The following categories in your spreadsheet do not match an existing database category. Please map them to an existing category before importing:
                  </p>
                  
                  <div className="space-y-2 pt-1">
                    {parseResult.unresolvedCategories.map((unresolved) => (
                      <div key={unresolved} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-white p-3 rounded-lg border border-amber-200">
                        <span className="font-poppins font-bold text-xs text-gray-800">
                          Spreadsheet Category: "{unresolved}"
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 font-noto">Map to:</span>
                          <select
                            value={categoryOverrides[unresolved] || ''}
                            onChange={(e) => handleResolveCategory(unresolved, e.target.value)}
                            className="bg-white border border-gray-300 rounded-md px-3 py-1.5 text-xs font-poppins font-semibold text-gray-900 focus:outline-none focus:border-[#8C7318]"
                          >
                            <option value="">-- Select Existing Category --</option>
                            {availableDbCategories.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Duplicate Strategy Selection */}
              {parseResult.duplicateCount > 0 && (
                <div className="bg-stone-50 border border-stone-200/90 rounded-xl p-4 space-y-2">
                  <label className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider block">
                    DUPLICATE PRODUCT HANDLING (Product ID or Name Match)
                  </label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs font-noto text-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="dupStrategy"
                        checked={duplicateStrategy === 'skip'}
                        onChange={() => setDuplicateStrategy('skip')}
                        className="text-[#8C7318]"
                      />
                      <span className="font-semibold">Skip existing products (Default)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="dupStrategy"
                        checked={duplicateStrategy === 'update'}
                        onChange={() => setDuplicateStrategy('update')}
                        className="text-[#8C7318]"
                      />
                      <span className="font-semibold">Update existing products with Excel data</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Filter Tabs */}
              <div className="flex items-center justify-between border-b border-gray-200 pt-2 text-xs font-poppins font-medium">
                <div className="flex items-center gap-2">
                  {(['all', 'valid', 'warning', 'error', 'duplicate'] as FilterTab[]).map((tab) => {
                    const isActive = activeFilterTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveFilterTab(tab)}
                        className={`px-3 py-2 border-b-2 capitalize transition-colors ${
                          isActive
                            ? 'border-[#8C7318] text-[#8C7318] font-bold'
                            : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                      >
                        {tab === 'all' ? `All (${parseResult.rows.length})` : tab}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs font-noto">
                  <thead className="bg-stone-100 font-poppins font-bold text-[10px] text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="px-3.5 py-2.5">Row</th>
                      <th className="px-3.5 py-2.5">Product Name</th>
                      <th className="px-3.5 py-2.5">Category</th>
                      <th className="px-3.5 py-2.5">Details</th>
                      <th className="px-3.5 py-2.5">Price</th>
                      <th className="px-3.5 py-2.5">Status & Validation Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {displayRows.map((row) => (
                      <tr key={row.rowNumber} className="hover:bg-stone-50/80 transition-colors">
                        <td className="px-3.5 py-2.5 font-mono text-gray-400">#{row.rowNumber}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-gray-900">{row.name}</td>
                        <td className="px-3.5 py-2.5 text-gray-600">
                          {row.isCategoryUnresolved ? (
                            <span className="text-amber-700 font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-600 inline shrink-0" />
                              Unresolved ({row.category})
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-medium">{row.category}</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-gray-500 max-w-[200px] truncate">{row.description}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-gray-900">₹{row.price}</td>
                        <td className="px-3.5 py-2.5">
                          {row.status === 'valid' && (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-poppins font-semibold text-[10px]">
                              <CheckCircle2 className="w-3 h-3" /> Valid
                            </span>
                          )}
                          {row.status === 'warning' && (
                            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full font-poppins font-semibold text-[10px]" title={row.warningMessage}>
                              <AlertTriangle className="w-3 h-3" /> {row.warningMessage}
                            </span>
                          )}
                          {row.status === 'error' && (
                            <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-poppins font-semibold text-[10px]" title={row.errorMessage}>
                              <XCircle className="w-3 h-3" /> {row.errorMessage}
                            </span>
                          )}
                          {row.status === 'sample' && (
                            <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full font-poppins font-semibold text-[10px]">
                              <Info className="w-3 h-3" /> Sample Row (Skipped)
                            </span>
                          )}
                          {row.isDuplicate && (
                            <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-poppins font-semibold text-[10px] ml-1">
                              <RefreshCw className="w-3 h-3" /> Duplicate Match
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* ================= STEP 4: PROCESSING ================= */}
          {step === 'processing' && (
            <div className="py-12 space-y-6 text-center max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-amber-100/70 text-[#8C7318] flex items-center justify-center mx-auto animate-bounce">
                <FileSpreadsheet className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  Importing Products...
                </h3>
                <p className="font-noto text-xs text-gray-500 font-light">
                  Processing row {processingCurrentIndex} of {parseResult?.rows.length || 0}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden border border-stone-200">
                <div
                  className="bg-[#8C7318] h-full transition-all duration-200"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* ================= STEP 5: SUMMARY ================= */}
          {step === 'summary' && (
            <div className="space-y-6 py-4">
              
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-3xl font-bold text-gray-900">
                  Bulk Import Complete
                </h3>
                <p className="font-noto text-xs text-gray-500">
                  Product catalogue updated successfully from Excel file.
                </p>
              </div>

              {/* Summary Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-poppins max-w-2xl mx-auto">
                <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block">Total Rows</span>
                  <span className="text-xl font-bold text-gray-900">{summaryStats.total}</span>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">Imported</span>
                  <span className="text-xl font-bold text-emerald-700">{summaryStats.imported}</span>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-blue-700 uppercase block">Updated</span>
                  <span className="text-xl font-bold text-blue-700">{summaryStats.updated}</span>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-amber-700 uppercase block">Skipped</span>
                  <span className="text-xl font-bold text-amber-700">{summaryStats.skipped}</span>
                </div>

                <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-center col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold text-red-700 uppercase block">Failed</span>
                  <span className="text-xl font-bold text-red-700">{summaryStats.failed}</span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer Controls Bar */}
        <div className="px-6 py-4 border-t border-gray-200/80 bg-stone-50/70 flex items-center justify-between">
          
          {step === 'upload' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold rounded-xl transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!selectedFile || isReading}
                onClick={handleReadAndMapColumns}
                className="px-6 py-2.5 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{isReading ? 'Reading Columns...' : 'Read & Map Columns'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 'mapping' && (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to File Upload</span>
              </button>

              <button
                type="button"
                disabled={!allRequiredMapped || isReading}
                onClick={handleProceedToPreview}
                className="px-7 py-2.5 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{isReading ? 'Validating Rows...' : 'Validate & Preview Rows'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 'preview' && (
            <>
              <button
                type="button"
                onClick={() => setStep('mapping')}
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-gray-700 font-poppins text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Column Mapping</span>
              </button>

              <button
                type="button"
                disabled={parseResult?.rows.length === 0}
                onClick={handleConfirmImport}
                className="px-7 py-2.5 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2"
              >
                <span>Confirm & Import ({parseResult?.rows.filter((r) => r.status !== 'error' && !r.isSample).length || 0} Products)</span>
                <Check className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 'summary' && (
            <>
              {summaryStats.failed > 0 ? (
                <button
                  type="button"
                  onClick={() => downloadErrorReport(parseResult?.rows.filter((r) => r.status === 'error') || [])}
                  className="px-5 py-2.5 border border-red-200 text-red-700 hover:bg-red-50 font-poppins text-xs font-semibold rounded-xl transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-red-600" />
                  <span>Download Error Report</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleFinish}
                className="px-8 py-2.5 bg-[#8C7318] hover:bg-[#735E13] text-white font-poppins text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                View Products
              </button>
            </>
          )}

        </div>

      </div>
    </div>
  );
};
