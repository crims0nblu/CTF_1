import { useEffect, useState } from 'react';
import { api } from '../services/api';

export interface PlatformStats {
  totalDesigns: number;
  totalCreators: number;
  totalRoyalties: number;
}

export const usePlatformStats = () => {
  const [stats, setStats] = useState<PlatformStats>({
    totalDesigns: 0,
    totalCreators: 0,
    totalRoyalties: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await api.get<{ data: PlatformStats }>('/stats/platform');
        setStats(response.data.data);
      } catch (err) {
        console.error('Error fetching platform stats:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch platform stats');
        // Set fallback values if API fails
        setStats({
          totalDesigns: 0,
          totalCreators: 0,
          totalRoyalties: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading, error };
};