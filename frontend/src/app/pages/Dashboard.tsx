import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardFooter } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  TrendingUp,
  Flame,
  MessageSquare,
  Heart,
  Eye,
  ShoppingCart,
  Users,
  Star,
  Share2,
  Bookmark,
  MoreHorizontal,
  Download,
  DollarSign,
  Award,
  Sparkles,
  Loader2,
} from "lucide-react";
import { api } from "../../services/api";
import { projectService } from "../../services/projectService";

type FeedItemType = "product" | "discussion" | "post";

interface FeedItem {
  id: string;
  type: FeedItemType;
  title: string;
  author: { name: string; avatar: string; username: string; verified?: boolean };
  thumbnail?: string;
  description: string;
  stats: { likes: number; views: number; comments: number; sales?: number };
  price?: string;
  tags: string[];
  timestamp: string;
  category: string;
  trending?: boolean;
  liked?: boolean;
}

function timeAgo(date: string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function initials(name: string) {
  return name?.substring(0, 2).toUpperCase() || "??";
}

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("all");
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hotTags, setHotTags] = useState<{ name: string; count: number }[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [topCreators, setTopCreators] = useState<{ name: string; username: string; avatar: string; count: number }[]>([]);
  const [recentPostAuthors, setRecentPostAuthors] = useState<{ name: string; username: string; avatar: string; text: string }[]>([]);

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsRes, postsRes] = await Promise.allSettled([
        projectService.getPublicProjects({ limit: 20 }),
        api.get('/posts', { params: { limit: 20, sort: 'recent' } }),
      ]);

      const projects = projectsRes.status === 'fulfilled' ? projectsRes.value : [];
      const posts = postsRes.status === 'fulfilled' ? (postsRes.value.data?.data || []) : [];

      // Build product feed items from published projects
      const productItems: FeedItem[] = projects.map((p: any) => ({
        id: p._id,
        type: "product",
        title: p.title,
        author: {
          name: p.owner?.displayName || p.owner?.username || "Unknown",
          avatar: p.owner?.avatar || "",
          username: p.owner?.username || "unknown",
          verified: p.owner?.isVerified || false,
        },
        thumbnail: p.thumbnailUrl || "",
        description: p.description || "A 3D design on Custom Forge.",
        stats: {
          likes: p.likesCount || 0,
          views: p.viewsCount || 0,
          comments: p.commentsCount || 0,
          sales: p.downloadsCount || 0,
        },
        price: p.price > 0 ? `$${p.price.toFixed(2)}` : undefined,
        tags: p.tags || [],
        timestamp: timeAgo(p.publishedAt || p.createdAt),
        category: p.category || "Custom Models",
        trending: (p.likesCount || 0) > 5,
      }));

      // Build discussion/post feed items from community posts
      const postItems: FeedItem[] = posts.map((p: any) => ({
        id: p._id,
        type: p.category === "Showcase" ? "post" : "discussion",
        title: p.title,
        author: {
          name: p.author?.displayName || p.author?.username || "Unknown",
          avatar: p.author?.avatar || "",
          username: p.author?.username || "unknown",
          verified: p.author?.isVerified || false,
        },
        thumbnail: p.image || "",
        description: p.content?.substring(0, 200) || "",
        stats: {
          likes: p.likesCount || 0,
          views: p.viewsCount || 0,
          comments: p.commentsCount || 0,
        },
        tags: p.tags || [],
        timestamp: timeAgo(p.createdAt),
        category: p.category || "General",
        trending: (p.likesCount || 0) > 10,
      }));

      // Interleave products and posts for a mixed feed
      const merged: FeedItem[] = [];
      let pi = 0, di = 0;
      while (pi < productItems.length || di < postItems.length) {
        if (pi < productItems.length) merged.push(productItems[pi++]);
        if (pi < productItems.length) merged.push(productItems[pi++]);
        if (di < postItems.length) merged.push(postItems[di++]);
      }
      setItems(merged);

      // Sidebar: extract hot tags from projects
      const tagCount: Record<string, number> = {};
      projects.forEach((p: any) => (p.tags || []).forEach((t: string) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
      const sorted = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 6);
      setHotTags(sorted.map(([name, count]) => ({ name, count })));

      // Sidebar: category counts
      const catCount: Record<string, number> = {};
      projects.forEach((p: any) => { const c = p.category || "Custom Models"; catCount[c] = (catCount[c] || 0) + 1; });
      setCategories(Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({ name, count })));

      // Sidebar: top creators by project count
      const creatorMap: Record<string, { name: string; username: string; avatar: string; count: number }> = {};
      projects.forEach((p: any) => {
        const u = p.owner?.username;
        if (!u) return;
        if (!creatorMap[u]) creatorMap[u] = { name: p.owner?.displayName || u, username: u, avatar: p.owner?.avatar || "", count: 0 };
        creatorMap[u].count++;
      });
      setTopCreators(Object.values(creatorMap).sort((a, b) => b.count - a.count).slice(0, 4));

      // Right sidebar: recent post authors
      const seen = new Set<string>();
      const recent = posts
        .filter((p: any) => p.author?.username && !seen.has(p.author.username) && seen.add(p.author.username))
        .slice(0, 3)
        .map((p: any) => ({
          name: p.author?.displayName || p.author?.username,
          username: p.author?.username,
          avatar: p.author?.avatar || "",
          text: p.title?.substring(0, 40) + "…",
        }));
      setRecentPostAuthors(recent);
    } catch (err) {
      console.error("Feed load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFeed(); }, [fetchFeed]);

  const handleLike = async (item: FeedItem) => {
    // Optimistic update
    setItems(prev => prev.map(i => i.id === item.id
      ? { ...i, liked: !i.liked, stats: { ...i.stats, likes: i.liked ? i.stats.likes - 1 : i.stats.likes + 1 } }
      : i
    ));
    try {
      if (item.type === "product") {
        await projectService.toggleLike(item.id);
      } else {
        await api.post(`/posts/${item.id}/like`);
      }
    } catch {
      // revert on failure
      setItems(prev => prev.map(i => i.id === item.id
        ? { ...i, liked: !i.liked, stats: { ...i.stats, likes: i.liked ? i.stats.likes - 1 : i.stats.likes + 1 } }
        : i
      ));
    }
  };

  const filtered = items.filter(item => {
    if (activeTab === "all") return true;
    if (activeTab === "marketplace") return item.type === "product";
    if (activeTab === "community") return item.type === "post";
    if (activeTab === "discussions") return item.type === "discussion";
    if (activeTab === "trending") return item.trending;
    return true;
  });

  return (
    <div className="pt-12 min-h-screen bg-background">
      <div className="max-w-[1800px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <aside className="lg:col-span-3 space-y-6">
            {/* Hot Tags */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <h3 className="font-semibold">Hot Tags</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {hotTags.length === 0 && (
                  <p className="text-sm text-muted-foreground">No tags yet — publish a design to see trending tags.</p>
                )}
                {hotTags.map((tag, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors">#{tag.name}</p>
                        <p className="text-xs text-muted-foreground">{tag.count} designs</p>
                      </div>
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-500" />
                  <h3 className="font-semibold">Active Categories</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {categories.length === 0 && (
                  <p className="text-sm text-muted-foreground">No categories yet.</p>
                )}
                {categories.map((cat, i) => (
                  <Badge key={i} variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors w-full justify-between">
                    <span>{cat.name}</span>
                    <span className="ml-2 opacity-70">{cat.count}</span>
                  </Badge>
                ))}
              </CardContent>
            </Card>

            {/* Top Creators */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-semibold">Top Creators</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {topCreators.length === 0 && (
                  <p className="text-sm text-muted-foreground">No creators yet.</p>
                )}
                {topCreators.map((creator, i) => (
                  <Link key={i} to={`/profile/${creator.username}`}>
                    <div className="flex items-center gap-3 group cursor-pointer">
                      <Avatar className="w-10 h-10 border-2 border-primary/20">
                        {creator.avatar && <AvatarImage src={creator.avatar} />}
                        <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">{initials(creator.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary">{creator.name}</p>
                        <p className="text-xs text-muted-foreground">{creator.count} designs</p>
                      </div>
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </aside>

          {/* Main Feed */}
          <main className="lg:col-span-6 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="marketplace">Shop</TabsTrigger>
                    <TabsTrigger value="community">Showcase</TabsTrigger>
                    <TabsTrigger value="discussions">Discuss</TabsTrigger>
                    <TabsTrigger value="trending"><Flame className="w-4 h-4" /></TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No content yet. Be the first to publish a design or start a discussion!</p>
                <div className="flex gap-3 justify-center mt-4">
                  <Link to="/editor"><Button>Open Editor</Button></Link>
                  <Link to="/community"><Button variant="outline">Community</Button></Link>
                </div>
              </Card>
            ) : (
              <ScrollArea className="h-[calc(100vh-180px)]">
                <div className="space-y-6">
                  {filtered.map(item => (
                    <FeedCard key={item.id} item={item} onLike={handleLike} />
                  ))}
                </div>
              </ScrollArea>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3 space-y-6">
            {/* Recent Discussions */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  <h3 className="font-semibold">Recently Active</h3>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentPostAuthors.length === 0 && (
                  <p className="text-sm text-muted-foreground">No recent posts yet.</p>
                )}
                {recentPostAuthors.map((a, i) => (
                  <Link key={i} to={`/profile/${a.username}`}>
                    <div className="flex items-center gap-3 group cursor-pointer">
                      <div className="relative">
                        <Avatar className="w-10 h-10">
                          {a.avatar && <AvatarImage src={a.avatar} />}
                          <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">{initials(a.name)}</AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary">{a.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{a.text}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <h3 className="font-semibold">Quick Actions</h3>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/editor">
                  <Button className="w-full justify-start gap-2" variant="outline">
                    <Sparkles className="w-4 h-4" /> New Design
                  </Button>
                </Link>
                <Link to="/marketplace">
                  <Button className="w-full justify-start gap-2" variant="outline">
                    <ShoppingCart className="w-4 h-4" /> Browse Marketplace
                  </Button>
                </Link>
                <Link to="/community">
                  <Button className="w-full justify-start gap-2" variant="outline">
                    <MessageSquare className="w-4 h-4" /> Community Forum
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Platform CTA */}
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-purple-500/5">
              <CardContent className="pt-6">
                <div className="aspect-video bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-3 flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-white" />
                </div>
                <p className="font-semibold mb-2">Share Your Designs</p>
                <p className="text-sm text-muted-foreground mb-3">Upload your 3D models and earn from the community.</p>
                <Link to="/editor">
                  <Button size="sm" className="w-full">Start Creating</Button>
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

interface FeedCardProps {
  item: FeedItem;
  onLike: (item: FeedItem) => void;
}

function FeedCard({ item, onLike }: FeedCardProps) {
  const icon = item.type === "product" ? <ShoppingCart className="w-4 h-4" />
    : item.type === "discussion" ? <MessageSquare className="w-4 h-4" />
    : <Heart className="w-4 h-4" />;

  const linkTo = item.type === "product" ? `/marketplace/${item.id}` : `/community`;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Link to={`/profile/${item.author.username}`}>
              <Avatar className="w-10 h-10">
                {item.author.avatar && <AvatarImage src={item.author.avatar} />}
                <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">{initials(item.author.name)}</AvatarFallback>
              </Avatar>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Link to={`/profile/${item.author.username}`}>
                  <p className="font-semibold hover:text-primary">{item.author.name}</p>
                </Link>
                {item.author.verified && (
                  <Badge variant="secondary" className="h-5 px-1.5">
                    <Star className="w-3 h-3 fill-primary text-primary" />
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                @{item.author.username} · {item.timestamp} · {item.category}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <Link to={linkTo}>
            <div className="flex items-center gap-2 mb-2 cursor-pointer group">
              {item.trending && <Flame className="w-4 h-4 text-orange-500" />}
              <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{item.title}</h3>
              {icon}
            </div>
          </Link>
          <p className="text-muted-foreground text-sm line-clamp-2">{item.description}</p>
        </div>

        {item.thumbnail && (
          <Link to={linkTo}>
            <div className="aspect-video bg-muted rounded-lg overflow-hidden cursor-pointer">
              <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </div>
          </Link>
        )}

        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {item.tags.slice(0, 5).map((tag, i) => (
              <Badge key={i} variant="secondary" className="text-xs">#{tag}</Badge>
            ))}
          </div>
        )}

        {item.price && (
          <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
            <DollarSign className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg">{item.price}</span>
            {item.stats.sales != null && (
              <span className="text-sm text-muted-foreground ml-auto">{item.stats.sales} downloads</span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t pt-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className={`gap-2 ${item.liked ? "text-red-500" : ""}`} onClick={() => onLike(item)}>
            <Heart className={`w-4 h-4 ${item.liked ? "fill-current" : ""}`} />
            {item.stats.likes}
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <MessageSquare className="w-4 h-4" />
            {item.stats.comments}
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <Eye className="w-4 h-4" />
            {item.stats.views}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm"><Share2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm"><Bookmark className="w-4 h-4" /></Button>
          {item.type === "product" && (
            <Link to={`/marketplace/${item.id}`}>
              <Button size="sm" className="gap-2">
                <Download className="w-4 h-4" /> View
              </Button>
            </Link>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
