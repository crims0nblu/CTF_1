import { api } from './api';

export interface Post {
  _id: string;
  author: { _id: string; username: string; displayName?: string; avatar?: string; isVerified?: boolean };
  title: string;
  content: string;
  image?: string;
  tags: string[];
  projectRef?: { _id: string; title: string; thumbnailUrl?: string } | null;
  isThread: boolean;
  parentPost?: string | null;
  category: string;
  likesCount: number;
  savesCount: number;
  sharesCount: number;
  viewsCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export const postsService = {
  getAllPosts: async (params?: { sort?: string; page?: number; limit?: number; category?: string; projectRef?: string }) => {
    const res = await api.get('/posts', { params });
    return { posts: res.data.data || [], pagination: res.data.pagination };
  },

  getPostById: async (id: string) => {
    const res = await api.get(`/posts/${id}`);
    return res.data.data;
  },

  getUserPosts: async (userId: string): Promise<Post[]> => {
    const res = await api.get(`/posts/user/${userId}`);
    return res.data.data || [];
  },

  createPost: async (data: {
    title: string;
    content: string;
    image?: string;
    tags?: string[];
    isThread?: boolean;
    parentPost?: string;
    projectRef?: string;
    category?: string;
  }): Promise<Post> => {
    const res = await api.post('/posts', data);
    return res.data.data;
  },

  updatePost: async (id: string, data: { title?: string; content?: string; tags?: string[] }): Promise<Post> => {
    const res = await api.put(`/posts/${id}`, data);
    return res.data.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },

  addComment: async (id: string, text: string) => {
    const res = await api.post(`/posts/${id}/comment`, { text });
    return res.data.data;
  },

  toggleLike: async (id: string): Promise<{ liked: boolean; likesCount: number }> => {
    const res = await api.post(`/posts/${id}/like`);
    return res.data;
  },

  toggleSave: async (id: string): Promise<{ saved: boolean; savesCount: number }> => {
    const res = await api.post(`/posts/${id}/save`);
    return res.data;
  },

  share: async (id: string): Promise<{ sharesCount: number }> => {
    const res = await api.post(`/posts/${id}/share`);
    return res.data;
  },
};

export default postsService;