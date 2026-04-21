// hooks/useUserProfile.ts
// Why: decouples data-fetching from the Profile component;
//      re-fetches automatically whenever the username param changes

import { useState, useEffect } from "react";
import { api } from "../services/api";

export interface UserProfile {
  _id: string;
  username: string;
  displayName?: string;
  bio?: string;
  avatar?: string;        // Cloudinary secure URL or null
  location?: string;
  website?: string;
  verified: boolean;
  followerCount: number;
  followingCount: number;
  earnings: number;
  remixEarnings: number;
  createdAt: string;
}

interface UseUserProfileResult {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useUserProfile(username?: string): UseUserProfileResult {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0); // increment to trigger refetch

  useEffect(() => {
    // Guard: username is required
    if (!username) {
      setLoading(false);
      return;
    }

    let cancelled = false; // prevents state update on unmounted component

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        // GET /api/users/:username — public endpoint, no auth required
        const { data } = await api.get(`/users/${username}`);
        if (!cancelled) setUser(data.data);
      } catch (err: any) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load profile");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProfile();

    // Cleanup: marks as cancelled so stale responses are ignored
    return () => {
      cancelled = true;
    };
  }, [username, tick]); // re-run when username changes OR refetch() called

  const refetch = () => setTick((t) => t + 1);

  return { user, loading, error, refetch };
}