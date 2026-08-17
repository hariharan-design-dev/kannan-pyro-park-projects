import * as XLSX from 'xlsx';
import { getStoredProducts, ProductItem } from './products-store';
import { fetchProducts, fetchCategories, CategoryData } from './products-service';

export interface TargetField {
  key: string;
  label: string;
  required: boolean;
  aliases: string[];
}

export const TARGET_FIELDS: TargetField[] = [
  { key: 'name', label: 'Product Name', required: true, aliases: ['productname', 'product', 'product_name', 'itemname', 'item', 'name', 'title'] },
  { key: 'category', label: 'Category', required: true, aliases: ['category', 'categoryname', 'category_name', 'productcategory', 'cat', 'type'] },
  { key: 'description', label: 'Details', required: false, aliases: ['details', 'description', 'productdescription', 'productdetails', 'info', 'shortdescription', 'desc'] },
  { key: 'price', label: 'Price', required: true, aliases: ['price', 'productprice', 'sellingprice', 'saleprice', 'unitprice', 'rate', 'mrp'] },
  { key: 'discount', label: 'Discount', required: false, aliases: ['discount', 'discountamount', 'discountprice', 'offer', 'offerprice', 'discountpercent', 'discountpercentage'] },
];

export interface ImportValidationRow {
  rowNumber: number;
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  categoryTag: string;
  description: string;
  price: number;
  stockQuantity: number;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  youtubeUrl?: string;
  instagramUrl?: string;
  images: string[];
  status: 'valid' | 'warning' | 'error' | 'duplicate' | 'sample';
  statusLabel: string;
  errorMessage?: string;
  warningMessage?: string;
  suggestedFix?: string;
  isDuplicate: boolean;
  isSample: boolean;
  isCategoryUnresolved?: boolean;
}

export interface ParseResult {
  filename: string;
  totalRows: number;
  validCount: number;
  warningCount: number;
  errorCount: number;
  duplicateCount: number;
  sampleCount: number;
  unresolvedCategories: string[];
  rows: ImportValidationRow[];
  headers: string[];
  columnMapping: Record<string, string>;
  missingRequiredFields: string[];
}

export function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function autoSuggestMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  const usedFields = new Set<string>();

  headers.forEach((header) => {
    const norm = normalizeHeader(header);
    let matchedKey = '';

    for (const field of TARGET_FIELDS) {
      if (!usedFields.has(field.key) && field.aliases.includes(norm)) {
        matchedKey = field.key;
        break;
      }
    }

    if (matchedKey) {
      mapping[header] = matchedKey;
      usedFields.add(matchedKey);
    } else {
      mapping[header] = 'ignore';
    }
  });

  return mapping;
}

export function parsePrice(val: any): number {
  if (val === undefined || val === null || val === '') return NaN;
  const str = String(val).replace(/[^0-9.-]/g, '');
  return parseFloat(str);
}

export async function readSpreadsheetFile(file: File): Promise<{ headers: string[]; rawJson: Record<string, any>[] }> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  const rawJson: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  const headers = rawJson.length > 0 ? Object.keys(rawJson[0]) : [];

  return { headers, rawJson };
}

export async function validateImportRows(
  filename: string,
  rawJson: Record<string, any>[],
  headers: string[],
  columnMapping: Record<string, string>,
  customCategoryOverrides?: Record<string, string>
): Promise<ParseResult> {
  let dbProducts: ProductItem[] = [];
  let dbCategories: CategoryData[] = [];

  try {
    dbProducts = await fetchProducts();
    dbCategories = await fetchCategories();
  } catch (err) {
    dbProducts = [];
  }

  const existingIdSet = new Set(dbProducts.map((p) => p.id.toLowerCase()));
  const existingNameSet = new Set(dbProducts.map((p) => p.name.trim().toLowerCase()));

  // Invert mapping: targetFieldKey -> headerName
  const invertedMapping: Record<string, string> = {};
  Object.entries(columnMapping).forEach(([header, targetKey]) => {
    if (targetKey && targetKey !== 'ignore') {
      invertedMapping[targetKey] = header;
    }
  });

  // Check missing required fields
  const missingRequiredFields: string[] = [];
  TARGET_FIELDS.filter((f) => f.required).forEach((f) => {
    if (!invertedMapping[f.key]) {
      missingRequiredFields.push(f.label);
    }
  });

  const categoryNameMap = new Map<string, string>();
  dbCategories.forEach((c) => {
    categoryNameMap.set(c.name.trim().toLowerCase(), c.name);
    categoryNameMap.set(c.slug.trim().toLowerCase(), c.name);
  });

  // Default category fallbacks
  const knownCategories = ['Flower Pots', 'Sparklers', 'Rockets', 'Ground Chakkars', 'Aerial Shots', 'Sound Effects', 'String Crackers', 'Gift Boxes'];
  knownCategories.forEach((c) => {
    if (!categoryNameMap.has(c.toLowerCase())) {
      categoryNameMap.set(c.toLowerCase(), c);
    }
  });

  const unresolvedCategoriesSet = new Set<string>();
  const rows: ImportValidationRow[] = [];

  let validCount = 0;
  let warningCount = 0;
  let errorCount = 0;
  let duplicateCount = 0;
  let sampleCount = 0;

  rawJson.forEach((rawRow, index) => {
    const rowNum = index + 2;

    const getFieldVal = (targetKey: string): string => {
      const headerName = invertedMapping[targetKey];
      if (!headerName || rawRow[headerName] === undefined || rawRow[headerName] === null) {
        return '';
      }
      return String(rawRow[headerName]).trim();
    };

    const rawId = getFieldVal('id');
    const rawName = getFieldVal('name');
    const rawCategoryInput = getFieldVal('category');
    const rawDescription = getFieldVal('description');
    const rawPriceInput = getFieldVal('price');
    const rawStockInput = getFieldVal('stockQuantity');
    const rawYoutube = getFieldVal('youtubeUrl');
    const rawInstagram = getFieldVal('instagramUrl');

    const rawImg1 = getFieldVal('image1');
    const rawImg2 = getFieldVal('image2');
    const rawImg3 = getFieldVal('image3');
    const rawImg4 = getFieldVal('image4');

    const isSample =
      rawId.toUpperCase().includes('SAMPLE') ||
      rawName.toUpperCase().includes('[EXAMPLE]') ||
      rawName.toUpperCase().includes('SAMPLE');

    const images: string[] = [];
    if (rawImg1) images.push(rawImg1);
    if (rawImg2) images.push(rawImg2);

    const hasExcessImages = Boolean(rawImg3 || rawImg4);

    if (images.length === 0) {
      images.push('/assets/prod-flower-pots-big.jpg');
    }

    // Resolve Category
    let resolvedCategory = rawCategoryInput;
    let isCategoryUnresolved = false;

    if (rawCategoryInput) {
      const cleanCatKey = rawCategoryInput.trim().toLowerCase();
      if (customCategoryOverrides && customCategoryOverrides[rawCategoryInput]) {
        resolvedCategory = customCategoryOverrides[rawCategoryInput];
      } else if (categoryNameMap.has(cleanCatKey)) {
        resolvedCategory = categoryNameMap.get(cleanCatKey)!;
      } else {
        isCategoryUnresolved = true;
        unresolvedCategoriesSet.add(rawCategoryInput);
      }
    }

    const prodSlug = rawName
      ? rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      : `product-${rowNum}`;
    const catSlug = resolvedCategory
      ? resolvedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      : 'general';
    const prodId = rawId || `P-${100 + rowNum}`;

    const numericPrice = parsePrice(rawPriceInput);
    const numericStock = rawStockInput !== '' ? Number(rawStockInput) : 20;

    const isDuplicate =
      existingIdSet.has(prodId.toLowerCase()) ||
      (rawName !== '' && existingNameSet.has(rawName.toLowerCase()));

    let status: 'valid' | 'warning' | 'error' | 'duplicate' | 'sample' = 'valid';
    let statusLabel = 'Valid';
    let errorMessage: string | undefined = undefined;
    let warningMessage: string | undefined = undefined;
    let suggestedFix: string | undefined = undefined;

    // Validation
    if (isSample) {
      status = 'sample';
      statusLabel = 'Sample Row';
      warningMessage = 'Example template row (Skipped automatically during import)';
      suggestedFix = 'No action required';
      sampleCount++;
    } else if (!rawName) {
      status = 'error';
      statusLabel = 'Error';
      errorMessage = 'Product Name column is missing or empty';
      suggestedFix = 'Provide a non-empty Product Name';
      errorCount++;
    } else if (rawPriceInput === '' || isNaN(numericPrice)) {
      status = 'error';
      statusLabel = 'Error';
      errorMessage = `Price '${rawPriceInput}' is not a valid number`;
      suggestedFix = 'Enter a positive numeric price (e.g. 450)';
      errorCount++;
    } else if (numericPrice < 0) {
      status = 'error';
      statusLabel = 'Error';
      errorMessage = 'Price cannot be negative';
      suggestedFix = 'Enter a positive price value';
      errorCount++;
    } else if (isNaN(numericStock) || numericStock < 0) {
      status = 'error';
      statusLabel = 'Error';
      errorMessage = `Stock Quantity '${rawStockInput}' is invalid`;
      suggestedFix = 'Enter a non-negative integer for stock quantity';
      errorCount++;
    } else if (hasExcessImages) {
      status = 'warning';
      statusLabel = 'Image Limit Warning';
      warningMessage = 'Maximum 2 product images are supported.';
      suggestedFix = 'Only Image 1 and Image 2 will be imported as product images';
      warningCount++;
    } else if (isDuplicate) {
      status = 'duplicate';
      statusLabel = 'Duplicate Product';
      warningMessage = `Product '${rawName}' or ID '${prodId}' already exists`;
      suggestedFix = 'Choose to skip or update existing product in import settings';
      duplicateCount++;
    } else if (isCategoryUnresolved) {
      status = 'warning';
      statusLabel = 'Unresolved Category';
      warningMessage = `Category '${rawCategoryInput}' does not exist.`;
      suggestedFix = 'Select an existing category or create the new category in Admin Categories';
      warningCount++;
    } else {
      validCount++;
    }

    rows.push({
      rowNumber: rowNum,
      id: prodId,
      name: rawName || `Unnamed Product #${rowNum}`,
      slug: prodSlug,
      category: resolvedCategory || 'General',
      categorySlug: catSlug,
      categoryTag: (resolvedCategory || 'GENERAL').toUpperCase(),
      description: rawDescription || `${rawName || 'Fireworks product'} crafted with Sivakasi quality.`,
      price: isNaN(numericPrice) ? 0 : numericPrice,
      stockQuantity: isNaN(numericStock) ? 0 : numericStock,
      stockStatus: numericStock === 0 ? 'Out of Stock' : numericStock <= 10 ? 'Low Stock' : 'In Stock',
      youtubeUrl: rawYoutube || undefined,
      instagramUrl: rawInstagram || undefined,
      images: images.slice(0, 4),
      status,
      statusLabel,
      errorMessage,
      warningMessage,
      suggestedFix,
      isDuplicate,
      isSample,
      isCategoryUnresolved,
    });
  });

  return {
    filename,
    totalRows: rows.length,
    validCount,
    warningCount,
    errorCount,
    duplicateCount,
    sampleCount,
    unresolvedCategories: Array.from(unresolvedCategoriesSet),
    rows,
    headers,
    columnMapping,
    missingRequiredFields,
  };
}
