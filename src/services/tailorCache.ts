export interface TailorCacheItem {
    _id: string;
    fullName: string;
    profileImage: string;
    city: string;
    locationLabel?: string;
    specialization: string[];
    experience: number;
    pricing: { category: string; price: number }[];
    portfolio: { image: string; description: string }[];
    bio: string;
    reviews: { rating: number }[];
    distance?: number;
}

const TAILORS_CACHE_KEY = 'stitch_tailors_cache_v1';

let tailorsRequestPromise: Promise<TailorCacheItem[]> | null = null;

export function readCachedTailors(): TailorCacheItem[] {
    const storageSources = [localStorage, sessionStorage];

    for (const storage of storageSources) {
        const cached = storage.getItem(TAILORS_CACHE_KEY);
        if (!cached) continue;

        try {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed)) {
                return parsed;
            }
        } catch (err) {
            console.error('Invalid tailors cache:', err);
        }
    }

    return [];
}

export function persistTailors(tailors: TailorCacheItem[]) {
    const serialized = JSON.stringify(tailors);
    sessionStorage.setItem(TAILORS_CACHE_KEY, serialized);
    localStorage.setItem(TAILORS_CACHE_KEY, serialized);
}

export async function getTailors(): Promise<TailorCacheItem[]> {
    const cached = readCachedTailors();
    if (cached.length > 0) {
        return cached;
    }

    if (tailorsRequestPromise) {
        return tailorsRequestPromise;
    }

    tailorsRequestPromise = fetch('/api/tailors')
        .then((res) => res.json())
        .then((data) => {
            if (Array.isArray(data)) {
                persistTailors(data);
                return data as TailorCacheItem[];
            }

            return [] as TailorCacheItem[];
        })
        .catch((err) => {
            console.error('Error fetching tailors:', err);
            return [] as TailorCacheItem[];
        })
        .finally(() => {
            tailorsRequestPromise = null;
        });

    return tailorsRequestPromise;
}

export function prefetchTailors() {
    void getTailors();
}
