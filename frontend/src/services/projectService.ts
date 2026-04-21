// frontend/src/services/projectService.ts
import { api } from "./api"; // Fixed path: if api.ts is in the same folder

export interface EditorState {
  color: string;
  metalness: number;
  roughness: number;
  wireframe: boolean; // This is required by your interface
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  textureUrl?: string | null;
  selectedMesh?: string | null;
  remixPercentage?: number;
  allowRemix?: boolean;
}

export interface Project {
  _id: string;
  owner: { _id: string; username: string; displayName?: string; avatar?: string };
  title: string;
  description?: string;
  status: 'draft' | 'published' | 'archived';
  modelUrl: string;
  modelPublicId?: string;
  thumbnailUrl?: string;
  editorState?: EditorState;
  category?: string;
  tags?: string[];
  price?: number;
  isRemixable?: boolean;
  likesCount: number;
  savesCount: number;
  sharesCount: number;
  viewsCount: number;
  commentsCount: number;
  publishedAt?: string;
  version?: number;
  createdAt: string;
  updatedAt: string;
}

export const projectService = {
  // 1. Get user's own projects
  getMyProjects: async (): Promise<Project[]> => {
    const res = await api.get('/projects/my-projects');
    return res.data.data || [];
  },

  // 2. Get a single project
  getProjectById: async (id: string): Promise<{ data: Project; permissions: any }> => {
    const res = await api.get(`/projects/${id}`);
    return res.data;
  },

  // 3. Create a new project (Handles both JSON and FormData for file uploads)
  createProject: async (data: FormData | any): Promise<Project> => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const res = await api.post('/projects', data, config);
    return res.data.data;
  },

  // 4. Update/Save existing project
  saveProject: async (id: string, data: FormData | any): Promise<Project> => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const res = await api.patch(`/projects/${id}`, data, config);
    return res.data.data;
  },

  // 5. Get public projects
  getPublicProjects: async (params?: { page?: number; limit?: number; search?: string }): Promise<Project[]> => {
    const res = await api.get('/projects/public', { params });
    return res.data.data || [];
  },

  publishProject: async (id: string, metadata?: { description?: string; category?: string; tags?: string[]; price?: number }): Promise<Project> => {
    const res = await api.post(`/projects/${id}/publish`, metadata || {});
    return res.data.data;
  },

  unpublishProject: async (id: string): Promise<Project> => {
    const res = await api.post(`/projects/${id}/unpublish`);
    return res.data.data;
  },

  deleteProject: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },

  toggleLike: async (id: string): Promise<{ liked: boolean; likesCount: number }> => {
    const res = await api.post(`/projects/${id}/like`);
    return res.data;
  },

  toggleSave: async (id: string): Promise<{ saved: boolean; savesCount: number }> => {
    const res = await api.post(`/projects/${id}/save`);
    return res.data;
  },

  forkProject: async (id: string): Promise<Project> => {
    const res = await api.post(`/projects/${id}/fork`);
    return res.data.data;
  },
};

export default projectService;