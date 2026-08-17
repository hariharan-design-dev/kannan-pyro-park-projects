export interface FavoriteItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

/**
 * Disconnected from Supabase public.favorites
 */
export async function fetchUserFavoriteProductIds(): Promise<string[]> {
  return [];
}

/**
 * Disconnected from Supabase public.favorites
 */
export async function addFavoriteInDb(productId: string): Promise<boolean> {
  return true;
}

/**
 * Disconnected from Supabase public.favorites
 */
export async function removeFavoriteInDb(productId: string): Promise<boolean> {
  return true;
}
