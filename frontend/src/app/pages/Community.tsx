import { useState, useEffect, useCallback } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import {
  Search,
  TrendingUp,
  MessageSquare,
  ThumbsUp,
  Send,
  Award,
  Flame,
  Clock,
  Loader2,
  Eye,
} from "lucide-react";
import { postsService } from "../../services/postsService";
import { useAuth } from "../../hooks/useAuth";

interface Post {
  _id: string;
  title: string;
  content: string;
  author: { _id: string; username: string; displayName?: string; avatar?: string; isVerified?: boolean };
  category: string;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  createdAt: string;
  image?: string;
}

const CATEGORY_LIST = ["All", "Discussion", "Feedback", "Collaboration", "Showcase", "Tutorial", "General"];

function timeAgo(date: string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function initials(name: string) {
  return (name || "??").substring(0, 2).toUpperCase();
}

export function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<"recent" | "trending" | "top">("recent");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewThread, setShowNewThread] = useState(false);
  const [topAuthors, setTopAuthors] = useState<{ username: string; name: string; avatar: string; count: number }[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const catParam = selectedCategory !== "All" ? selectedCategory : undefined;
      const { posts: data } = await postsService.getAllPosts({ sort, limit: 50, category: catParam });
      setPosts(data as Post[]);

      const authorMap: Record<string, { username: string; name: string; avatar: string; count: number }> = {};
      data.forEach((p: any) => {
        const u = p.author?.username;
        if (!u) return;
        if (!authorMap[u]) authorMap[u] = { username: u, name: p.author?.displayName || u, avatar: p.author?.avatar || "", count: 0 };
        authorMap[u].count++;
      });
      setTopAuthors(Object.values(authorMap).sort((a, b) => b.count - a.count).slice(0, 5));

      const { posts: allPosts } = await postsService.getAllPosts({ limit: 200 });
      const counts: Record<string, number> = {};
      allPosts.forEach((p: any) => { counts[p.category] = (counts[p.category] || 0) + 1; });
      setCategoryCounts(counts);
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  }, [sort, selectedCategory]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleLike = async (post: Post) => {
    if (!user) return;
    const wasLiked = likedIds.has(post._id);
    setLikedIds(prev => { const s = new Set(prev); wasLiked ? s.delete(post._id) : s.add(post._id); return s; });
    setPosts(prev => prev.map(p => p._id === post._id
      ? { ...p, likesCount: wasLiked ? p.likesCount - 1 : p.likesCount + 1 } : p));
    try {
      await postsService.toggleLike(post._id);
    } catch {
      setLikedIds(prev => { const s = new Set(prev); wasLiked ? s.add(post._id) : s.delete(post._id); return s; });
      setPosts(prev => prev.map(p => p._id === post._id
        ? { ...p, likesCount: wasLiked ? p.likesCount + 1 : p.likesCount - 1 } : p));
    }
  };

  const filtered = posts.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
                  Community Hub
                </span>
              </h1>
              <p className="text-muted-foreground text-lg">Connect, collaborate, and learn from fellow creators</p>
            </div>
            {user && (
              <Button className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]" onClick={() => setShowNewThread(true)}>
                <Send className="w-4 h-4 mr-2" />New Thread
              </Button>
            )}
          </div>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input placeholder="Search discussions..." className="pl-10 h-12" value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)} />
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Card className="mb-6">
              <CardHeader><CardTitle className="text-sm">Categories</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  {CATEGORY_LIST.map(cat => {
                    const count = cat === "All"
                      ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
                      : (categoryCounts[cat] || 0);
                    return (
                      <button key={cat} onClick={() => setSelectedCategory(cat)}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors ${
                          selectedCategory === cat
                            ? "bg-primary/10 text-primary border-l-2 border-primary"
                            : "hover:bg-muted/50 text-muted-foreground"
                        }`}>
                        <div className="flex items-center space-x-3">
                          <MessageSquare className="w-4 h-4" />
                          <span>{cat === "All" ? "All Discussions" : cat}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">{count}</Badge>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center">
                  <Flame className="w-4 h-4 mr-2 text-orange-500" />Top Contributors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {topAuthors.length === 0 && <p className="text-xs text-muted-foreground">No contributors yet.</p>}
                {topAuthors.map((author, index) => (
                  <div key={author.username} className="flex items-center space-x-3">
                    <div className="text-sm font-bold text-muted-foreground w-6">#{index + 1}</div>
                    <Avatar className="w-8 h-8">
                      {author.avatar && <AvatarImage src={author.avatar} />}
                      <AvatarFallback className="text-xs bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">
                        {initials(author.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{author.name}</p>
                      <p className="text-xs text-muted-foreground">{author.count} posts</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </aside>

          <div className="lg:col-span-3">
            <Tabs value={sort} onValueChange={(v) => setSort(v as any)} className="mb-6">
              <TabsList>
                <TabsTrigger value="recent"><Clock className="w-4 h-4 mr-2" />Recent</TabsTrigger>
                <TabsTrigger value="trending"><TrendingUp className="w-4 h-4 mr-2" />Trending</TabsTrigger>
                <TabsTrigger value="top"><Award className="w-4 h-4 mr-2" />Top</TabsTrigger>
              </TabsList>
            </Tabs>

            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No discussions found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try a different search query." : "Be the first to start a discussion!"}
                </p>
                {user && (
                  <Button onClick={() => setShowNewThread(true)}>
                    <Send className="w-4 h-4 mr-2" />Start a Thread
                  </Button>
                )}
              </Card>
            ) : (
              <div className="space-y-4">
                {filtered.map(post => (
                  <ThreadCard key={post._id} post={post} liked={likedIds.has(post._id)} onLike={handleLike} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <NewThreadDialog
        open={showNewThread}
        onClose={() => setShowNewThread(false)}
        onCreated={() => { setShowNewThread(false); fetchPosts(); }}
      />
    </div>
  );
}

function ThreadCard({ post, liked, onLike }: { post: Post; liked: boolean; onLike: (p: Post) => void }) {
  return (
    <Card className="group hover:shadow-lg transition-all hover:border-primary/20">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="w-10 h-10">
            {post.author?.avatar && <AvatarImage src={post.author.avatar} />}
            <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">
              {initials(post.author?.displayName || post.author?.username || "?")}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="mb-2">
              <h3 className="text-lg font-semibold group-hover:text-primary transition-colors truncate">{post.title}</h3>
              <div className="flex items-center space-x-3 text-sm text-muted-foreground mt-1">
                <span>by {post.author?.displayName || post.author?.username || "Unknown"}</span>
                <span>·</span>
                <span>{timeAgo(post.createdAt)}</span>
                <Badge variant="outline" className="ml-2">{post.category}</Badge>
              </div>
            </div>

            {post.content && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{post.content}</p>
            )}

            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {post.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">#{tag}</Badge>
                ))}
              </div>
            )}

            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <button onClick={() => onLike(post)}
                className={`flex items-center space-x-2 hover:text-primary transition-colors ${liked ? "text-primary" : ""}`}>
                <ThumbsUp className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
                <span>{post.likesCount}</span>
              </button>
              <span className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" /><span>{post.commentsCount}</span>
              </span>
              <span className="flex items-center space-x-2">
                <Eye className="w-4 h-4" /><span>{post.viewsCount} views</span>
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function NewThreadDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [tags, setTags] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) { setError("Title and content are required."); return; }
    setSubmitting(true);
    setError("");
    try {
      await postsService.createPost({
        title: title.trim(),
        content: content.trim(),
        category,
        tags: tags.split(",").map(t => t.trim()).filter(Boolean),
      });
      setTitle(""); setContent(""); setTags(""); setCategory("General");
      onCreated();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Start a New Thread</DialogTitle></DialogHeader>
        <div className="space-y-4 pt-2">
          <Input placeholder="Thread title *" value={title} onChange={e => setTitle(e.target.value)} />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["Discussion", "Feedback", "Collaboration", "Showcase", "Tutorial", "General"].map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Textarea placeholder="Share your thoughts... *" rows={5} value={content}
            onChange={e => setContent(e.target.value)} />
          <Input placeholder="Tags (comma separated)" value={tags} onChange={e => setTags(e.target.value)} />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Post Thread
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
