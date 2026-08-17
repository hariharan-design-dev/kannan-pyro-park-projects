export const FAVOURITES_EVENT_NAME = 'kanna_favourites_updated';

function getStorageKey(): string {
  if (typeof window === 'undefined') return 'kanna_user_favourites_guest';
  const isLoggedIn = localStorage.getItem('kanna_user_logged_in') === 'true';
  const userId = isLoggedIn ? (localStorage.getItem('kanna_user_id') || 'customer_user') : 'guest';
  return `kanna_user_favourites_${userId}`;
}

export function getFavouriteProductIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function isProductFavourited(id: string): boolean {
  if (!id) return false;
  const ids = getFavouriteProductIds();
  return ids.includes(id);
}

/**
 * Frontend session state synchronization
 */
export async function syncFavouritesWithSupabase(): Promise<string[]> {
  if (typeof window === 'undefined') return [];
  return getFavouriteProductIds();
}

export function toggleFavouriteProduct(id: string): boolean {
  if (!id || typeof window === 'undefined') return false;
  const currentIds = getFavouriteProductIds();
  const index = currentIds.indexOf(id);
  let isNowFav = false;

  if (index >= 0) {
    currentIds.splice(index, 1);
    isNowFav = false;
  } else {
    currentIds.push(id);
    isNowFav = true;
  }

  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(currentIds));
    window.dispatchEvent(new CustomEvent(FAVOURITES_EVENT_NAME, { detail: { id, isNowFav } }));
  } catch (e) {
    console.error('Failed to save favourites:', e);
  }

  return isNowFav;
}

export function addFavouriteProduct(id: string): void {
  if (!id || typeof window === 'undefined') return;
  const currentIds = getFavouriteProductIds();
  if (!currentIds.includes(id)) {
    currentIds.push(id);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(currentIds));
      window.dispatchEvent(new CustomEvent(FAVOURITES_EVENT_NAME, { detail: { id, isNowFav: true } }));
    } catch (e) {
      console.error('Failed to add favourite:', e);
    }
  }
}

export function removeFavouriteProduct(id: string): void {
  if (!id || typeof window === 'undefined') return;
  const currentIds = getFavouriteProductIds();
  const filtered = currentIds.filter((item) => item !== id);
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent(FAVOURITES_EVENT_NAME, { detail: { id, isNowFav: false } }));
  } catch (e) {
    console.error('Failed to remove favourite:', e);
  }
}

export function getFavouriteCount(): number {
  return getFavouriteProductIds().length;
}
