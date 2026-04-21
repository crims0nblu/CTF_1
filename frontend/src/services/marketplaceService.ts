import { api } from './api';

export interface MarketplaceProduct {
  _id: string;
  name?: string;
  title?: string;            // projects use "title"
  description?: string;
  category: string;
  price: number;
  thumbnail: string | null;  // resolved from thumbnailUrl
  thumbnailUrl?: string;
  modelUrl: string | null;
  creator?: {                // marketplace model shape
    _id: string; username: string; displayName?: string; avatar?: string; verified?: boolean;
  };
  owner?: {                  // project shape
    _id: string; username: string; displayName?: string; avatar?: string;
  };
  stats?: {
    likes: number; downloads: number; views: number; remixes: number;
  };
  likesCount?: number;
  viewsCount?: number;
  downloadsCount?: number;
  earnings?: number;
  remixEarnings?: number;
  isRemixable?: boolean;
  tags?: string[];
  createdAt: string;
}

export const marketplaceService = {
  // GET /api/marketplace — published projects only
  getAllProducts: async (filters?: { category?: string; search?: string; sortBy?: string; page?: number; limit?: number }) => {
    const params: Record<string, string> = {};
    if (filters?.category && filters.category !== 'all') params.category = filters.category;
    if (filters?.search)  params.search  = filters.search;
    if (filters?.sortBy)  params.sortBy  = filters.sortBy;
    if (filters?.page)    params.page    = String(filters.page);
    if (filters?.limit)   params.limit   = String(filters.limit);

    const res = await api.get('/marketplace', { params });
    // Backend may return { models } or { products } depending on handler
    return res.data.models || res.data.products || res.data.data || [];
  },

  // GET /api/marketplace/:id
  getProductById: async (id: string) => {
    const res = await api.get(`/marketplace/${id}`);
    return res.data.data || res.data;
  },

  // GET /api/marketplace/user/:username — public
  getUserProducts: async (username: string): Promise<MarketplaceProduct[]> => {
    const res = await api.get(`/marketplace/user/${username}`);
    return res.data.models || res.data.products || [];
  },

  // GET /api/marketplace/user/published — own (auth required)
  getMyPublishedProducts: async (): Promise<MarketplaceProduct[]> => {
    const res = await api.get('/marketplace/user/published');
    return res.data.models || res.data.products || [];
  },

  // POST /api/marketplace
  createProduct: async (data: Partial<MarketplaceProduct>) => {
    const res = await api.post('/marketplace', data);
    return res.data.product || res.data.data;
  },

  // PUT /api/marketplace/:id
  updateProduct: async (id: string, data: Partial<MarketplaceProduct>) => {
    const res = await api.put(`/marketplace/${id}`, data);
    return res.data.product || res.data.data;
  },

  // DELETE /api/marketplace/:id
  deleteProduct: async (id: string) => {
    await api.delete(`/marketplace/${id}`);
  },

  // POST /api/marketplace/:id/like
  toggleLike: async (id: string) => {
    const res = await api.post(`/marketplace/${id}/like`);
    return res.data;
  },

  // POST /api/marketplace/:id/download
  downloadProduct: async (id: string) => {
    const res = await api.post(`/marketplace/${id}/download`);
    return res.data.downloadUrl;
  },

  // frontend/src/services/marketplaceService.ts
  publishProject: async (formData: FormData, projectId: string) => {
    const res = await api.post(`/projects/${projectId}/publish`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

export default marketplaceService;