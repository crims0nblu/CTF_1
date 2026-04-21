import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardFooter } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Slider } from "../components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Search,
  Filter,
  Star,
  GitBranch,
  ShoppingCart,
  Heart,
  TrendingUp,
  Flame,
  Sparkles,
  Award,
  Eye,
  Download,
} from "lucide-react";
import { ThreeDViewer } from "../components/ThreeDViewer";
import { useMarketplace } from "../../hooks/useMarketplace";

export function Marketplace() {
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [favorites, setFavorites] = useState<string[]>([]);

  const { products, loading } = useMarketplace({
    filters: {
      search: searchQuery,
      category: selectedCategory === "all" ? undefined : selectedCategory,
      sortBy,
    },
  });

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]
    );
  };

  const filteredProducts = products.filter((product) => {
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    return matchesPrice;
  });

  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Discover{" "}
            <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
              Amazing Designs
            </span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Browse thousands of 3D product designs from creators worldwide
          </p>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search designs, creators..."
              className="pl-10 h-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full lg:w-48 h-12">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="accessories">Accessories</SelectItem>
              <SelectItem value="tech">Tech</SelectItem>
              <SelectItem value="home">Home</SelectItem>
              <SelectItem value="gaming">Gaming</SelectItem>
              <SelectItem value="lifestyle">Lifestyle</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full lg:w-48 h-12">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="recent">Recently Added</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-12">
            <Filter className="w-4 h-4 mr-2" />
            More Filters
          </Button>
        </div>

        {/* Featured Tabs */}
        <Tabs defaultValue="all" className="mb-8">
          <TabsList className="grid w-full max-w-2xl grid-cols-4 h-12">
            <TabsTrigger value="all">
              <Sparkles className="w-4 h-4 mr-2" />
              All
            </TabsTrigger>
            <TabsTrigger value="trending">
              <TrendingUp className="w-4 h-4 mr-2" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="remixable">
              <GitBranch className="w-4 h-4 mr-2" />
              Remixable
            </TabsTrigger>
            <TabsTrigger value="new">
              <Flame className="w-4 h-4 mr-2" />
              New
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block">
            <Card className="sticky top-24">
              <CardContent className="p-6 space-y-6">
                <div>
                  <h3 className="font-semibold mb-4 flex items-center">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-3 block">
                        Price Range: ${priceRange[0]} - ${priceRange[1]}
                      </label>
                      <Slider
                        value={priceRange}
                        onValueChange={setPriceRange}
                        min={0}
                        max={200}
                        step={5}
                        className="mt-2"
                      />
                    </div>

                    <div className="pt-2">
                      <label className="text-sm font-medium mb-3 block">Features</label>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2 text-sm cursor-pointer">
                          <input type="checkbox" className="rounded border-border" />
                          <span>Remixable</span>
                        </label>
                        <label className="flex items-center space-x-2 text-sm cursor-pointer">
                          <input type="checkbox" className="rounded border-border" />
                          <span>Original Only</span>
                        </label>
                        <label className="flex items-center space-x-2 text-sm cursor-pointer">
                          <input type="checkbox" className="rounded border-border" />
                          <span>On Sale</span>
                        </label>
                        <label className="flex items-center space-x-2 text-sm cursor-pointer">
                          <input type="checkbox" className="rounded border-border" />
                          <span>Free Shipping</span>
                        </label>
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="text-sm font-medium mb-3 block">Rating</label>
                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <label
                            key={rating}
                            className="flex items-center space-x-2 text-sm cursor-pointer"
                          >
                            <input type="checkbox" className="rounded border-border" />
                            <div className="flex items-center">
                              {[...Array(rating)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3 h-3 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                              <span className="ml-2">& up</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  Reset Filters
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {filteredProducts.length} results
              </p>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  Grid View
                </Button>
                <Button variant="ghost" size="sm">
                  List View
                </Button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="aspect-square bg-muted animate-pulse" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-muted animate-pulse mb-2" />
                      <div className="h-3 bg-muted animate-pulse mb-3" />
                      <div className="h-3 bg-muted animate-pulse" />
                    </CardContent>
                  </Card>
                ))
              ) : (
                filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    isFavorite={favorites.includes(product._id)}
                    onToggleFavorite={() => toggleFavorite(product._id)}
                  />
                ))
              )}
            </div>

            {filteredProducts.length === 0 && (
              <Card className="p-12 text-center">
                <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No designs found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or search query</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    creator?: {
      username: string;
      avatar?: string;
    };
    price: number;
    ratings?: { rating: number }[];
    stats?: {
      downloads: number;
    };
    isRemixable: boolean;
    tags?: string[];
    modelType?: "cube" | "sphere" | "torus" | "cylinder" | "shoe" | "gadget";
  };
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

function ProductCard({ product, isFavorite, onToggleFavorite }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Calculate average rating
  const averageRating = product.ratings && product.ratings.length > 0 
    ? product.ratings.reduce((sum, r) => sum + r.rating, 0) / product.ratings.length 
    : 0;

  return (
    <Card
      className="group overflow-hidden transition-all hover:shadow-2xl hover:-translate-y-1 border-border/50 hover:border-primary/20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/marketplace/${product._id}`}>
        <div className="relative aspect-square bg-muted/20 cursor-pointer">
          <ThreeDViewer
            modelType={(product.modelType as "cube" | "sphere" | "torus" | "cylinder" | "shoe" | "gadget") || "cube"}
            showControls={false}
            autoRotate={isHovered}
            className="h-full"
          />

          {/* Overlay Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-2 pointer-events-none">
            {product.tags?.includes("Trending") && (
              <Badge className="bg-[#EC4899]/90 backdrop-blur-sm">
                <TrendingUp className="w-3 h-3 mr-1" />
                Trending
              </Badge>
            )}
            {product.tags?.includes("Bestseller") && (
              <Badge className="bg-[#10B981]/90 backdrop-blur-sm">
                <Award className="w-3 h-3 mr-1" />
                Bestseller
              </Badge>
            )}
            {product.isRemixable && (
              <Badge variant="outline" className="bg-background/90 backdrop-blur-sm">
                <GitBranch className="w-3 h-3 mr-1" />
                Remixable
              </Badge>
            )}
          </div>

          {/* Favorite Button */}
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm hover:bg-background pointer-events-auto z-10"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFavorite ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </Button>

          {/* Quick Actions (shown on hover) */}
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 pointer-events-none">
            <div className="flex gap-2">
              <Button size="sm" className="flex-1 bg-primary/90 backdrop-blur-sm hover:bg-primary pointer-events-auto">
                <ShoppingCart className="w-4 h-4 mr-2" />
                View Details
              </Button>
              {product.isRemixable && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-background/90 backdrop-blur-sm hover:bg-background pointer-events-auto"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <GitBranch className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </Link>

      <CardContent className="p-4">
        <Link to={`/marketplace/${product._id}`} className="block mb-2">
          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <Link
          to={`/profile/${product.creator?.username}`}
          className="flex items-center space-x-2 mb-3 group/creator"
        >
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">
              {product.creator?.username?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm text-muted-foreground group-hover/creator:text-foreground transition-colors">
            {product.creator?.username || "Unknown"}
          </span>
        </Link>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-sm">{averageRating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({product.ratings?.length || 0})</span>
          </div>
          <div className="flex items-center space-x-3 text-xs text-muted-foreground">
            <span className="flex items-center">
              <Eye className="w-3 h-3 mr-1" />
              {product.stats?.downloads || 0}
            </span>
            <span className="flex items-center">
              <Download className="w-3 h-3 mr-1" />
              {Math.floor((product.stats?.downloads || 0) * 0.8)}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold">${product.price || 0}</p>
          {product.isRemixable && (
            <p className="text-xs text-muted-foreground">+ Remix earnings</p>
          )}
        </div>
        <Link to={`/marketplace/${product._id}`}>
          <Button variant="outline" size="sm">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
