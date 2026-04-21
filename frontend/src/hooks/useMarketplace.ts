// hooks/useMarketplace.ts
// Why: centralises marketplace data fetching;
//      accepts optional username to fetch a specific user's products

import { useState, useEffect } from "react";
import { api } from "../services/api";
import { marketplaceService } from "../services/marketplaceService";

export interface Product {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  thumbnail: string | null;  // resolved Cloudinary URL from backend
  modelUrl: string | null;   // resolved Cloudinary URL from backend
  creator: {
    _id: string;
    username: string;
    displayName?: string;
    avatar?: string;
    verified: boolean;
  };
  stats: {
    likes: number;
    downloads: number;
    views: number;
    remixes: number;
  };
  earnings: number;
  remixEarnings: number;
  isRemixable: boolean;
  tags: string[];
  createdAt: string;
}

interface UseMarketplaceResult {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// ─── useMarketplace ───────────────────────────────────────────────────────────
// username (optional): if provided, fetches only that user's published products
// ownPublished (optional): if true + authenticated, fetches own published products
// filters (optional): category, search, sortBy for filtering products
export function useMarketplace(options?: {
  username?: string;
  ownPublished?: boolean;
  filters?: { category?: string; search?: string; sortBy?: string };
}): UseMarketplaceResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        let data;

        if (options?.ownPublished) {
          // GET /api/marketplace/user/published — requires auth (own products)
          const response = await api.get("/marketplace/user/published");
          data = response.data;
        } else if (options?.username) {
          // GET /api/marketplace/user/:username — public, any user's products
          const response = await api.get(`/marketplace/user/${options.username}`);
          data = response.data;
        } else {
          // General marketplace with filters
          data = { products: await marketplaceService.getAllProducts(options?.filters) };
        }

        // Both paginated and non-paginated responses are handled:
        // paginated returns { products: [...] }; user route returns { products: [...] }
        if (!cancelled) setProducts(data.products || []);
      } catch (err: any) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load products");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [options?.username, options?.ownPublished, options?.filters?.category, options?.filters?.search, options?.filters?.sortBy, tick]);

  const refetch = () => setTick((t) => t + 1);

  return { products, loading, error, refetch };
}