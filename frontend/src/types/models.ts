// ─── Shared model types ───────────────────────────────────────────────────────
// Keep in sync with Mongoose schemas in backend/models/

export interface EditorState {
  color: string;
  metalness: number;
  roughness: number;
  wireframe: boolean;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale:    { x: number; y: number; z: number };
  textureUrl?: string | null;
  selectedMesh?: string | null;
  remixPercentage?: number;
  allowRemix?: boolean;
}

export interface UserRef {
  _id: string;
  username: string;
  displayName?: string;
  avatar?: string;
  isVerified?: boolean;
}

export interface Project {
  _id: string;
  owner: UserRef;
  title: string;
  description?: string;
  status: 'draft' | 'published' | 'archived';
  modelUrl: string;
  modelPublicId?: string;
  thumbnailUrl?: string;
  thumbnailPublicId?: string;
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
  downloadsCount?: number;
  publishedAt?: string;
  version?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: UserRef;
  text: string;
  likedBy?: string[];
  createdAt: string;
}

export interface Post {
  _id: string;
  author: UserRef;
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
  comments?: Comment[];
  replies?: Post[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  _id: string;
  username: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  location?: string;
  website?: string;
  links?: string[];
  role?: string;
  isVerified?: boolean;
  followerCount: number;
  followingCount: number;
  publishedCount: number;
  draftCount?: number;      // owner only
  email?: string;           // owner only
  earnings?: number;        // owner only
  remixEarnings?: number;   // owner only
  createdAt: string;
}

export interface Permissions {
  isOwner: boolean;
  canEdit: boolean;
  canPublish?: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  permissions?: Permissions;
  pagination?: Pagination;
  message?: string;
}