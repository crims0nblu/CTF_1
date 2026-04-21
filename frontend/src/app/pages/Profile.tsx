// pages/Profile.tsx
// Dynamic profile page:
//   - /profile/:username       → loads any user's public profile
//   - Navigating from own avatar → loads own profile (same route, own username)
// Data sources:
//   - User info      → GET /api/users/:username
//   - Published products (own)  → GET /api/marketplace/user/published (auth)
//   - Published products (other)→ GET /api/marketplace/user/:username (public)
//   - Stats          → GET /api/stats/user/:username
//   - Saved projects → GET /api/projects/my-projects (own only)

import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ThreeDViewer } from "../components/ThreeDViewer";
import { api } from "../../services/api";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useMarketplace, type Product } from "../../hooks/useMarketplace";
import { useAuth } from "../../hooks/useAuth";
import {
  MapPin,
  Link as LinkIcon,
  Calendar,
  Award,
  TrendingUp,
  DollarSign,
  GitBranch,
  Users,
  Settings,
  Share2,
  ExternalLink,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface UserStats {
  followers: number;
  following: number;
  totalProjects: number;
  totalLikes: number;
  totalDownloads: number;
  totalEarnings: number;
  remixEarnings: number;
}

// ─── Profile ──────────────────────────────────────────────────────────────────
export function Profile() {
  // useParams reads the :username segment from the URL
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth(); // logged-in user from context

  // Determines if the viewer is looking at their own profile
  const isOwnProfile = currentUser?.username === username;

  // ── Fetch profile user data ──────────────────────────────────────────────
  const { user, loading: userLoading, error: userError, refetch: refetchUser } =
    useUserProfile(username);

  // ── Fetch published products ─────────────────────────────────────────────
  // If own profile → use authenticated endpoint (sees all own published)
  // If other user  → use public endpoint
  const {
    products: publishedProducts,
    loading: productsLoading,
  } = useMarketplace(
    isOwnProfile
      ? { ownPublished: true }
      : { username }
  );

  // ── Fetch stats ──────────────────────────────────────────────────────────
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!username) return;
    setStatsLoading(true);
    try {
      const { data } = await api.get(`/stats/user/${username}`);
      setUserStats(data.data);
    } catch {
      setUserStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ── Fetch saved projects (own profile only) ──────────────────────────────
  const [savedProjects, setSavedProjects] = useState<any[]>([]);
  const [savedProjectsLoading, setSavedProjectsLoading] = useState(false);

  useEffect(() => {
    if (!isOwnProfile) return; // skip for other users' profiles
    let cancelled = false;
    setSavedProjectsLoading(true);
    api
      .get("/projects/my-projects")
      .then(({ data }) => {
        if (!cancelled) setSavedProjects(data.data || data.projects || []);
      })
      .catch(() => {
        if (!cancelled) setSavedProjects([]);
      })
      .finally(() => {
        if (!cancelled) setSavedProjectsLoading(false);
      });
    return () => { cancelled = true; };
  }, [isOwnProfile, username]);

  // ── Follow / Unfollow ────────────────────────────────────────────────────
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Check if current user already follows this profile
  useEffect(() => {
    if (!currentUser || isOwnProfile) return;
    api.get(`/users/${username}/is-following`)
      .then(({ data }) => setIsFollowing(data.isFollowing))
      .catch(() => {});
  }, [username, currentUser, isOwnProfile]);

  const handleFollow = async () => {
    if (!currentUser) return; // redirect to login if unauthenticated
    setFollowLoading(true);
    try {
      // POST /api/users/:username/follow — toggles follow state on server
      const { data } = await api.post(`/users/${username}/follow`);
      setIsFollowing(data.isFollowing);
      fetchStats(); // refresh follower count after follow/unfollow
    } catch {
      // silently fail; could show a toast here
    } finally {
      setFollowLoading(false);
    }
  };

  // ── Share profile ────────────────────────────────────────────────────────
  const handleShare = () => {
    // Web Share API (mobile) falls back to clipboard copy
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: `${user?.displayName || username}'s profile`, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────
  if (userLoading) {
    return (
      <div className="min-h-screen pt-16 bg-background">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-muted rounded-lg" />
            <div className="h-64 bg-muted rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error / not found ────────────────────────────────────────────────────
  if (userError || !user) {
    return (
      <div className="min-h-screen pt-16 bg-background">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground text-lg">
                {userError || "User not found."}
              </p>
              <Button className="mt-4" onClick={refetchUser}>
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Profile Header ─────────────────────────────────────────────── */}
        <Card className="overflow-hidden">
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]" />

          <CardContent className="relative px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6 -mt-16">

              {/* Avatar — uses Cloudinary URL if available */}
              <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                {user.avatar && <AvatarImage src={user.avatar} alt={user.username} />}
                <AvatarFallback className="text-4xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">
                  {user.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold truncate">
                    {user.displayName || user.username}
                  </h1>
                  {user.verified && (
                    <Badge className="bg-[#10B981] shrink-0">
                      <Award className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground mb-3">@{user.username}</p>
                <p className="text-foreground mb-4 max-w-2xl">
                  {user.bio || "No bio available"}
                </p>

                {/* Meta links */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {user.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {user.location}
                    </span>
                  )}
                  {user.website && (
                    <a
                      href={user.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      <LinkIcon className="w-4 h-4" />
                      {user.website.replace(/^https?:\/\//, "")}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined{" "}
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 shrink-0">
                {isOwnProfile ? (
                  <Button variant="outline" asChild>
                    <Link to="/settings">
                      <Settings className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Link>
                  </Button>
                ) : (
                  <Button
                    onClick={handleFollow}
                    disabled={followLoading || !currentUser}
                    variant={isFollowing ? "outline" : "default"}
                    className={isFollowing ? "" : "bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]"}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    {followLoading ? "..." : isFollowing ? "Following" : "Follow"}
                  </Button>
                )}
                <Button variant="outline" onClick={handleShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-8 pt-6 border-t border-border">
              <StatCard
                label="Designs"
                value={statsLoading ? "—" : userStats?.totalProjects ?? 0}
              />
              <StatCard
                label="Followers"
                value={statsLoading ? "—" : userStats?.followers ?? 0}
              />
              <StatCard
                label="Following"
                value={statsLoading ? "—" : userStats?.following ?? 0}
              />
              <StatCard
                label="Total Earnings"
                value={statsLoading ? "—" : `$${userStats?.totalEarnings?.toFixed(2) ?? "0.00"}`}
                highlight
              />
              <StatCard
                label="Remix Earnings"
                value={statsLoading ? "—" : `$${userStats?.remixEarnings?.toFixed(2) ?? "0.00"}`}
                highlight
              />
            </div>
          </CardContent>
        </Card>

        {/* ── Content Tabs ───────────────────────────────────────────────── */}
        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3 h-12">
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="remixes">Remix Tree</TabsTrigger>
          </TabsList>

          {/* ── Portfolio ─────────────────────────────────────────────────── */}
          <TabsContent value="portfolio">
            <Tabs defaultValue={isOwnProfile ? "saved" : "published"}>
              <TabsList className="mb-4">
                {isOwnProfile && (
                  <TabsTrigger value="saved">
                    My Projects ({savedProjects.length})
                  </TabsTrigger>
                )}
                <TabsTrigger value="published">
                  Published ({publishedProducts.length})
                </TabsTrigger>
              </TabsList>

              {/* Saved projects — own profile only */}
              {isOwnProfile && (
                <TabsContent value="saved">
                  <ProductGrid
                    loading={savedProjectsLoading}
                    items={savedProjects}
                    emptyMessage="No saved projects yet."
                    renderCard={(project) => (
                      <Card
                        key={project._id}
                        className="overflow-hidden hover:shadow-lg transition-shadow"
                      >
                        <div className="aspect-square bg-muted/20 flex items-center justify-center">
                          <ThreeDViewer
                            modelUrl={project.modelUrl}
                            autoRotate
                            showControls={false}
                          />
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold truncate">{project.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {project.description}
                          </p>
                          <Badge variant="secondary" className="text-xs mt-2">
                            {project.category}
                          </Badge>
                        </CardContent>
                      </Card>
                    )}
                  />
                </TabsContent>
              )}

              {/* Published products — any profile */}
              <TabsContent value="published">
                <ProductGrid
                  loading={productsLoading}
                  items={publishedProducts}
                  emptyMessage="No published products yet."
                  renderCard={(product: Product) => (
                    <Link to={`/marketplace/${product._id}`} key={product._id}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                        <div className="aspect-square bg-muted/20 flex items-center justify-center overflow-hidden">
                          {product.thumbnail ? (
                            // Cloudinary URL — resolved on the backend
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy" // defers off-screen image loads
                            />
                          ) : product.modelUrl ? (
                            <ThreeDViewer
                              modelUrl={product.modelUrl}
                              autoRotate
                              showControls={false}
                            />
                          ) : (
                            <div className="text-muted-foreground text-sm">No preview</div>
                          )}
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold truncate">{product.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {product.description}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {product.category}
                            </Badge>
                            {product.price > 0 && (
                              <span className="font-bold text-primary">
                                ${product.price.toFixed(2)}
                              </span>
                            )}
                          </div>
                          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                            <span>❤️ {product.stats?.likes || 0}</span>
                            <span>⬇️ {product.stats?.downloads || 0}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )}
                />
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* ── Revenue Dashboard ─────────────────────────────────────────── */}
          <TabsContent value="revenue" className="space-y-6">
            {statsLoading ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6 space-y-2">
                      <div className="h-4 bg-muted/20 rounded animate-pulse" />
                      <div className="h-8 bg-muted/20 rounded animate-pulse" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                <RevenueCard
                  label="Total Earnings"
                  value={`$${userStats?.totalEarnings?.toFixed(2) || "0.00"}`}
                  sub="+18% from last month"
                  icon={<DollarSign className="w-5 h-5 text-primary" />}
                  accent="primary"
                />
                <RevenueCard
                  label="Remix Royalties"
                  value={`$${userStats?.remixEarnings?.toFixed(2) || "0.00"}`}
                  sub={
                    userStats?.totalEarnings
                      ? `${((userStats.remixEarnings / userStats.totalEarnings) * 100).toFixed(0)}% of total`
                      : "0% of total"
                  }
                  icon={<GitBranch className="w-5 h-5 text-[#10B981]" />}
                  accent="emerald"
                />
                <RevenueCard
                  label="Avg. Per Design"
                  value={`$${
                    userStats?.totalProjects && userStats?.totalEarnings
                      ? (userStats.totalEarnings / userStats.totalProjects).toFixed(2)
                      : "0.00"
                  }`}
                  sub={`Across ${userStats?.totalProjects || 0} designs`}
                  icon={<TrendingUp className="w-5 h-5 text-[#EC4899]" />}
                  accent="pink"
                />
              </div>
            )}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Earnings Over Time</h3>
                <div className="w-full h-[300px] bg-muted/50 rounded-lg flex items-center justify-center text-muted-foreground">
                  Chart placeholder
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Remix Tree ────────────────────────────────────────────────── */}
          <TabsContent value="remixes">
            <Card>
              <CardContent className="p-8 text-center">
                <GitBranch className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">Remix Genealogy Tree</h3>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Interactive visualisation showing how designs have been remixed
                  with real-time earnings attribution.
                </p>
                <div className="mt-8 space-y-4">
                  {publishedProducts
                    .filter((p) => (p.stats?.remixes || 0) > 0)
                    .slice(0, 5)
                    .map((p) => (
                      <RemixNode
                        key={p._id}
                        name={p.name}
                        level={0}
                        earnings={`$${p.earnings?.toFixed(2) || "0.00"}`}
                        derivatives={p.stats?.remixes || 0}
                      />
                    ))}
                  {publishedProducts.filter((p) => (p.stats?.remixes || 0) > 0).length === 0 && (
                    <p className="text-muted-foreground">No remixes yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="text-center">
      <p
        className={`text-2xl font-bold ${
          highlight ? "text-[#10B981]" : ""
        }`}
      >
        {value}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function RevenueCard({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent: "primary" | "emerald" | "pink";
}) {
  const borders: Record<string, string> = {
    primary: "border-primary/20 from-primary/5",
    emerald: "border-[#10B981]/20 from-[#10B981]/5",
    pink: "border-[#EC4899]/20 from-[#EC4899]/5",
  };
  return (
    <Card className={`border bg-gradient-to-br ${borders[accent]} to-transparent`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          {icon}
        </div>
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">
          <TrendingUp className="w-3 h-3 inline mr-1" />
          {sub}
        </p>
      </CardContent>
    </Card>
  );
}

// Generic grid with loading skeleton and empty state
function ProductGrid<T>({
  loading,
  items,
  emptyMessage,
  renderCard,
}: {
  loading: boolean;
  items: T[];
  emptyMessage: string;
  renderCard: (item: T) => React.ReactNode;
}) {
  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <div className="aspect-square bg-muted/20 animate-pulse" />
            <CardContent className="p-4 space-y-2">
              <div className="h-4 bg-muted/20 rounded animate-pulse" />
              <div className="h-3 bg-muted/20 rounded animate-pulse w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(renderCard)}
    </div>
  );
}

function RemixNode({
  name,
  level,
  earnings,
  derivatives,
  creator,
}: {
  name: string;
  level: number;
  earnings: string;
  derivatives: number;
  creator?: string;
}) {
  const colors = ["border-primary", "border-[#10B981]", "border-[#EC4899]"];
  const bgColors = ["bg-primary/5", "bg-[#10B981]/5", "bg-[#EC4899]/5"];

  return (
    <div
      className={`p-4 rounded-lg border-l-4 ${colors[level % 3]} ${bgColors[level % 3]} hover:shadow-lg transition-all text-left`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold">{name}</h4>
            <Badge variant="outline" className="text-xs">Level {level}</Badge>
          </div>
          {creator && (
            <p className="text-sm text-muted-foreground mb-1">by @{creator}</p>
          )}
          <div className="flex gap-4 text-sm">
            <span className="text-[#10B981] font-semibold">{earnings}</span>
            {derivatives > 0 && (
              <span className="text-muted-foreground">
                <GitBranch className="w-3 h-3 inline mr-1" />
                {derivatives} {derivatives === 1 ? "derivative" : "derivatives"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}