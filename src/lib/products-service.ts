import { ProductItem } from '@/lib/products-store';

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductQueryFilters {
  categorySlug?: string;
  searchQuery?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: 'featured' | 'low-high' | 'high-low';
  includeUnpublished?: boolean;
}

const DEFAULT_CATEGORIES: CategoryData[] = [
  { id: 'cat-1', name: 'Flower Pots', slug: 'flower-pots', description: 'Traditional and fountain flower pots', is_active: true },
  { id: 'cat-2', name: 'Sparklers', slug: 'sparklers', description: 'Dazzling colorful handheld sparklers', is_active: true },
  { id: 'cat-[#cat-3]', name: 'Ground Chakkars', slug: 'ground-chakkars', description: 'Fast spinning ground fireworks', is_active: true },
  { id: 'cat-4', name: 'Rockets', slug: 'rockets', description: 'High flying whistle and burst rockets', is_active: true },
  { id: 'cat-5', name: 'Aerial Shots', slug: 'aerial-shots', description: 'Multi-shot sky fireworks display', is_active: true },
  { id: 'cat-6', name: 'Gift Boxes', slug: 'gift-boxes', description: 'Assorted family celebration value packs', is_active: true },
];

const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'p1',
    name: 'Flower Pots Deluxe',
    slug: 'flower-pots-deluxe',
    category: 'Flower Pots',
    categorySlug: 'flower-pots',
    categoryTag: 'FLOWER POTS',
    description: 'Vibrant golden fountain with colorful stars shooting up to 10 feet.',
    price: 450,
    stockStatus: 'In Stock',
    stockQuantity: 25,
    stock: 25,
    rating: 4.8,
    reviewsCount: 32,
    image: '/assets/prod-flower-pots-big.jpg',
    images: ['/assets/prod-flower-pots-big.jpg', '/assets/detail-thumb-1.jpg'],
    badge: 'BESTSELLER',
    badgeType: 'bestseller',
    isActive: true,
    isPublished: true,
  },
  {
    id: 'p2',
    name: 'Sparklers Mega Pack (50cm)',
    slug: 'sparklers-mega-pack',
    category: 'Sparklers',
    categorySlug: 'sparklers',
    categoryTag: 'SPARKLERS',
    description: 'Long-lasting electric sparklers with crackling gold and silver sparks.',
    price: 320,
    stockStatus: 'In Stock',
    stockQuantity: 40,
    stock: 40,
    rating: 4.9,
    reviewsCount: 45,
    image: '/assets/cat-sparklers.jpg',
    images: ['/assets/cat-sparklers.jpg'],
    isActive: true,
    isPublished: true,
  },
  {
    id: 'p3',
    name: 'Spinning Ground Chakkars Special',
    slug: 'spinning-ground-chakkars-special',
    category: 'Ground Chakkars',
    categorySlug: 'ground-chakkars',
    categoryTag: 'GROUND CHAKKARS',
    description: 'Smooth high-speed spinning wheels producing brilliant rings of fire.',
    price: 280,
    stockStatus: 'In Stock',
    stockQuantity: 18,
    stock: 18,
    rating: 4.7,
    reviewsCount: 28,
    image: '/assets/prod-ground-chakkar.jpg',
    images: ['/assets/prod-ground-chakkar.jpg'],
    isActive: true,
    isPublished: true,
  },
  {
    id: 'p4',
    name: 'Sky Rocket Thunder Whistle',
    slug: 'sky-rocket-thunder-whistle',
    category: 'Rockets',
    categorySlug: 'rockets',
    categoryTag: 'ROCKETS',
    description: 'Powerful sky rocket with loud whistle sound followed by colorful palm burst.',
    price: 580,
    stockStatus: 'In Stock',
    stockQuantity: 12,
    stock: 12,
    rating: 4.9,
    reviewsCount: 19,
    image: '/assets/prod-rocket-classic.jpg',
    images: ['/assets/prod-rocket-classic.jpg'],
    badge: 'VALUE PACK',
    badgeType: 'valuepack',
    isActive: true,
    isPublished: true,
  },
  {
    id: 'p5',
    name: '12-Shot Aerial Display Shells',
    slug: '12-shot-aerial-display-shells',
    category: 'Aerial Shots',
    categorySlug: 'aerial-shots',
    categoryTag: 'AERIAL SHOTS',
    description: '12 consecutive multi-colored aerial bursts lighting up the night sky.',
    price: 1250,
    stockStatus: 'In Stock',
    stockQuantity: 8,
    stock: 8,
    rating: 5.0,
    reviewsCount: 54,
    image: '/assets/cat-aerial-shots.jpg',
    images: ['/assets/cat-aerial-shots.jpg'],
    isActive: true,
    isPublished: true,
  },
  {
    id: 'p6',
    name: 'Royal Family Gift Box',
    slug: 'royal-family-gift-box',
    category: 'Gift Boxes',
    categorySlug: 'gift-boxes',
    categoryTag: 'GIFT BOXES',
    description: 'Complete family celebration box containing 25+ selected firework varieties.',
    price: 3500,
    stockStatus: 'In Stock',
    stockQuantity: 15,
    stock: 15,
    rating: 4.9,
    reviewsCount: 68,
    image: '/assets/cat-gift-boxes.jpg',
    images: ['/assets/cat-gift-boxes.jpg'],
    badge: 'BESTSELLER',
    badgeType: 'bestseller',
    isActive: true,
    isPublished: true,
  },
];

let inMemoryCategories = [...DEFAULT_CATEGORIES];
let inMemoryProducts = [...DEFAULT_PRODUCTS];

export function formatDbProduct(prod: any): ProductItem {
  return {
    id: prod.id,
    name: prod.name,
    slug: prod.slug || prod.id,
    category: prod.category || 'General',
    categorySlug: prod.categorySlug || 'general',
    categoryTag: (prod.category || 'GENERAL').toUpperCase(),
    description: prod.description || '',
    price: Number(prod.price || 0),
    badge: prod.badge,
    badgeType: prod.badgeType,
    stockStatus: prod.stockQuantity <= 0 ? 'Out of Stock' : prod.stockQuantity <= 5 ? 'Low Stock' : 'In Stock',
    stockQuantity: prod.stockQuantity || 0,
    stock: prod.stockQuantity || 0,
    rating: 4.8,
    reviewsCount: 24,
    image: prod.image || '/assets/prod-flower-pots-big.jpg',
    images: prod.images || [prod.image || '/assets/prod-flower-pots-big.jpg'],
    isActive: prod.isActive ?? true,
    isPublished: prod.isPublished ?? true,
  };
}

/**
 * CATEGORIES API (Frontend Only)
 */
export async function fetchCategories(): Promise<CategoryData[]> {
  return inMemoryCategories;
}

export async function createCategory(data: { name: string; slug?: string; description?: string; is_active?: boolean }): Promise<CategoryData> {
  const cleanName = data.name.trim();
  const cleanSlug = data.slug?.trim() || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newCat: CategoryData = {
    id: `cat-${Date.now()}`,
    name: cleanName,
    slug: cleanSlug,
    description: data.description || '',
    is_active: data.is_active ?? true,
  };
  inMemoryCategories.push(newCat);
  return newCat;
}

export async function updateCategory(id: string, data: { name?: string; slug?: string; description?: string; is_active?: boolean }): Promise<CategoryData> {
  const idx = inMemoryCategories.findIndex((c) => c.id === id);
  if (idx < 0) throw new Error('Category not found.');
  const target = inMemoryCategories[idx];
  if (data.name !== undefined) target.name = data.name.trim();
  if (data.slug !== undefined) target.slug = data.slug.trim();
  if (data.description !== undefined) target.description = data.description;
  if (data.is_active !== undefined) target.is_active = data.is_active;
  return target;
}

export async function deleteCategory(id: string): Promise<void> {
  inMemoryCategories = inMemoryCategories.filter((c) => c.id !== id);
}

/**
 * PRODUCTS API (Frontend Only)
 */
export async function fetchProducts(filters?: ProductQueryFilters): Promise<ProductItem[]> {
  let list = [...inMemoryProducts];

  if (filters?.categorySlug && filters.categorySlug !== 'all') {
    list = list.filter((p) => p.categorySlug === filters.categorySlug);
  }

  if (filters?.searchQuery && filters.searchQuery.trim() !== '') {
    const q = filters.searchQuery.trim().toLowerCase();
    list = list.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  if (filters?.minPrice !== undefined) {
    list = list.filter((p) => p.price >= filters.minPrice!);
  }

  if (filters?.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters?.inStockOnly) {
    list = list.filter((p) => (p.stockQuantity ?? p.stock ?? 0) > 0);
  }

  if (filters?.sortBy === 'low-high') {
    list.sort((a, b) => a.price - b.price);
  } else if (filters?.sortBy === 'high-low') {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

export async function fetchProductByIdOrSlug(idOrSlug: string): Promise<ProductItem | null> {
  if (!idOrSlug) return null;
  const found = inMemoryProducts.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  return found || null;
}

/**
 * IMAGE UPLOAD HELPER (Frontend Only - Creates Object URL)
 */
export async function uploadProductImageToStorage(file: File, productId: string): Promise<string> {
  if (typeof window !== 'undefined' && window.URL && window.URL.createObjectURL) {
    return window.URL.createObjectURL(file);
  }
  return '/assets/prod-flower-pots-big.jpg';
}

/**
 * CREATE PRODUCT (Frontend Only)
 */
export async function createProduct(data: {
  name: string;
  slug?: string;
  categoryId?: string | null;
  description: string;
  price: number;
  stockQuantity: number;
  isActive?: boolean;
  isFeatured?: boolean;
  imageFiles?: File[];
  imageUrls?: string[];
}): Promise<ProductItem> {
  const cleanName = data.name.trim();
  const cleanSlug = data.slug?.trim() || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const id = `prod-${Date.now()}`;

  let images: string[] = [];
  if (data.imageUrls && data.imageUrls.length > 0) {
    images.push(...data.imageUrls);
  }
  if (data.imageFiles && data.imageFiles.length > 0) {
    for (const f of data.imageFiles) {
      const url = await uploadProductImageToStorage(f, id);
      images.push(url);
    }
  }
  if (images.length === 0) {
    images = ['/assets/prod-flower-pots-big.jpg'];
  }

  const categoryObj = inMemoryCategories.find((c) => c.id === data.categoryId) || inMemoryCategories[0];
  const catName = categoryObj ? categoryObj.name : 'General';
  const catSlug = categoryObj ? categoryObj.slug : 'general';

  const newProd: ProductItem = {
    id,
    name: cleanName,
    slug: cleanSlug,
    category: catName,
    categorySlug: catSlug,
    categoryTag: catName.toUpperCase(),
    description: data.description,
    price: data.price,
    stockStatus: data.stockQuantity <= 0 ? 'Out of Stock' : data.stockQuantity <= 5 ? 'Low Stock' : 'In Stock',
    stockQuantity: data.stockQuantity,
    stock: data.stockQuantity,
    rating: 5.0,
    reviewsCount: 1,
    image: images[0],
    images,
    isActive: data.isActive ?? true,
    isPublished: data.isActive ?? true,
  };

  inMemoryProducts.unshift(newProd);
  return newProd;
}

/**
 * UPDATE PRODUCT (Frontend Only)
 */
export async function updateProduct(
  id: string,
  data: {
    name?: string;
    slug?: string;
    categoryId?: string | null;
    description?: string;
    price?: number;
    stockQuantity?: number;
    isActive?: boolean;
    isFeatured?: boolean;
    newImageFiles?: File[];
    existingImageUrls?: string[];
  }
): Promise<ProductItem> {
  const target = inMemoryProducts.find((p) => p.id === id);
  if (!target) throw new Error('Product not found.');

  if (data.name !== undefined) target.name = data.name.trim();
  if (data.slug !== undefined) target.slug = data.slug.trim();
  if (data.description !== undefined) target.description = data.description;
  if (data.price !== undefined) target.price = data.price;
  if (data.stockQuantity !== undefined) {
    target.stockQuantity = data.stockQuantity;
    target.stock = data.stockQuantity;
    target.stockStatus = data.stockQuantity <= 0 ? 'Out of Stock' : data.stockQuantity <= 5 ? 'Low Stock' : 'In Stock';
  }
  if (data.isActive !== undefined) {
    target.isActive = data.isActive;
    target.isPublished = data.isActive;
  }

  return target;
}

/**
 * DELETE PRODUCT (Frontend Only)
 */
export async function deleteProduct(id: string): Promise<boolean> {
  inMemoryProducts = inMemoryProducts.filter((p) => p.id !== id);
  return true;
}

/**
 * PUBLISH PRODUCT (Frontend Only)
 */
export async function publishProduct(id: string, publish: boolean = true): Promise<ProductItem> {
  const target = inMemoryProducts.find((p) => p.id === id);
  if (!target) throw new Error('Product not found.');
  target.isActive = publish;
  target.isPublished = publish;
  return target;
}
