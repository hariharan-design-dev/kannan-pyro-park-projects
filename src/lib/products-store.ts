export interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  categoryTag: string;
  description: string;
  price: number;
  badge?: string;
  badgeType?: 'bestseller' | 'valuepack';
  stockStatus: 'Available' | 'In Stock' | 'Low Stock' | 'Out of Stock';
  stockQuantity: number;
  stock: number;
  rating: number;
  reviewsCount: number;
  image: string;
  images: string[];
  youtubeUrl?: string;
  instagramUrl?: string;
  isActive?: boolean;
  isPublished?: boolean;
}

export const INITIAL_PRODUCTS: ProductItem[] = [];

export function getStoredProducts(): ProductItem[] {
  return [];
}

export function saveStoredProducts(products: ProductItem[]): void {
  // Obsolete: Product persistence is handled strictly by Supabase public.products
}

export function getProductByIdOrSlug(idOrSlug: string): ProductItem | undefined {
  return undefined;
}

export function saveProduct(product: ProductItem): void {
  // Obsolete: Product persistence is handled strictly by Supabase public.products
}
