import { useState, useEffect, useCallback } from 'react';
import projectService, { type Project, type EditorState } from '../services/projectService';

export function useProjects() {
  const [projects, setProjects]   = useState<Project[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [tick, setTick]           = useState(0);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getMyProjects();
      setProjects(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [tick]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const refetch = () => setTick(t => t + 1);

  // Create a new draft and return it
  const createProject = async (data: Parameters<typeof projectService.createProject>[0]) => {
    const project = await projectService.createProject(data);
    setProjects(prev => [project, ...prev]);
    return project;
  };

  // Save / auto-save with editorState
  const saveProject = async (id: string, data: { editorState?: EditorState; modelUrl?: string; title?: string; [key: string]: any }) => {
    const updated = await projectService.saveProject(id, data);
    setProjects(prev => prev.map(p => p._id === id ? updated : p));
    return updated;
  };

  // Publish
  const publish = async (id: string) => {
    const updated = await projectService.publishProject(id);
    setProjects(prev => prev.map(p => p._id === id ? updated : p));
    return updated;
  };

  // Unpublish
  const unpublish = async (id: string) => {
    const updated = await projectService.unpublishProject(id);
    setProjects(prev => prev.map(p => p._id === id ? updated : p));
    return updated;
  };

  // Delete
  const deleteProject = async (id: string) => {
    await projectService.deleteProject(id);
    setProjects(prev => prev.filter(p => p._id !== id));
  };

  return { projects, loading, error, refetch, createProject, saveProject, publish, unpublish, deleteProject };
}

// Single project loader (for Editor page)
export function useProject(id?: string) {
  const [project, setProject]         = useState<Project | null>(null);
  const [permissions, setPermissions] = useState<{ isOwner: boolean; canEdit: boolean } | null>(null);
  const [loading, setLoading]         = useState(!!id);
  const [error, setError]             = useState<string | null>(null);

  useEffect(() => {
    if (!id) { setLoading(false); return; }

    let cancelled = false;
    setLoading(true);
    setError(null);

    projectService.getProjectById(id)
      .then(({ data, permissions }) => {
        if (cancelled) return;
        setProject(data);
        setPermissions(permissions);
      })
      .catch((err: any) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load project');
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [id]);

  const updateLocal = (updated: Partial<Project>) =>
    setProject(prev => prev ? { ...prev, ...updated } : prev);

  return { project, permissions, loading, error, updateLocal };
}