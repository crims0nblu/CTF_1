import { useState, useEffect, useCallback } from 'react';
import postsService, { type Post } from '../services/postsService';

interface UsePostsOptions {
  sort?: string;
  page?: number;
  limit?: number;
  category?: string;
  projectRef?: string;
}

export function usePosts(options: UsePostsOptions = {}) {
  const [posts, setPosts]         = useState<Post[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);
  const [tick, setTick]           = useState(0);

  const { sort = 'recent', page = 1, limit = 20, category, projectRef } = options;

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { posts: data, pagination: pg } = await postsService.getAllPosts({ sort, page, limit, category, projectRef });
      setPosts(data);
      setPagination(pg);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch posts');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [sort, page, limit, category, projectRef, tick]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const refetch = () => setTick(t => t + 1);

  // Optimistic like toggle
  const toggleLike = async (id: string) => {
    setPosts(prev => prev.map(p =>
      p._id === id ? { ...p, likesCount: p.likesCount + 1 } : p
    ));
    try {
      const { likesCount } = await postsService.toggleLike(id);
      setPosts(prev => prev.map(p => p._id === id ? { ...p, likesCount } : p));
    } catch {
      refetch();
    }
  };

  const toggleSave = async (id: string) => {
    try {
      const { savesCount } = await postsService.toggleSave(id);
      setPosts(prev => prev.map(p => p._id === id ? { ...p, savesCount } : p));
    } catch {}
  };

  const share = async (id: string) => {
    try {
      const { sharesCount } = await postsService.share(id);
      setPosts(prev => prev.map(p => p._id === id ? { ...p, sharesCount } : p));
    } catch {}
  };

  const createPost = async (data: Parameters<typeof postsService.createPost>[0]) => {
    const post = await postsService.createPost(data);
    setPosts(prev => [post, ...prev]);
    return post;
  };

  const deletePost = async (id: string) => {
    await postsService.deletePost(id);
    setPosts(prev => prev.filter(p => p._id !== id));
  };

  return { posts, loading, error, pagination, refetch, toggleLike, toggleSave, share, createPost, deletePost };
}

export default usePosts;