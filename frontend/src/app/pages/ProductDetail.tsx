import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Separator } from "../components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ScrollArea } from "../components/ui/scroll-area";
import { ThreeDViewer } from "../components/ThreeDViewer";
import { marketplaceService } from "../../services/marketplaceService";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
} from "../components/ui/dialog";
import {
  ArrowLeft,
  Heart,
  Share2,
  Download,
  ShoppingCart,
  Star,
  Menu,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
  GitBranch,
  Package,
  Truck,
  CreditCard,
  RefreshCw,
  Shield,
  MessageSquare,
  ThumbsUp,
  Eye,
  Palette,
} from "lucide-react";
import { Textarea } from "../components/ui/textarea";

interface ProductVariant {
  id: string;
  name: string;
  price: string;
  color?: string;
  material?: string;
}

export function ProductDetail() {
  const { productId } = useParams();
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [rating, setRating] = useState(0);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      try {
        setLoading(true);
        const data = await marketplaceService.getProductById(productId);
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (error || !product) {
    return <div className="min-h-screen flex items-center justify-center">Error: {error || 'Product not found'}</div>;
  }

  const variants: ProductVariant[] = [
    {
      id: product._id,
      name: product.name,
      price: `$${product.price || 0}`,
      color: "#FFFFFF",
      material: "Default",
    },
  ];
  const productImages = product.thumbnail ? [product.thumbnail] : [
    "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&h=800&fit=crop",
  ];

  const averageRating = product.ratings && product.ratings.length > 0 
    ? product.ratings.reduce((sum: number, r: any) => sum + r.rating, 0) / product.ratings.length 
    : 0;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>

            {/* Variants Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Product Variants</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-3">
                  {variants.map((variant, index) => (
                    <Card
                      key={variant.id}
                      className={`cursor-pointer transition-all ${
                        selectedVariant === index
                          ? "border-primary bg-primary/5"
                          : "hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedVariant(index)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{variant.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {variant.material}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">{variant.price}</p>
                            {variant.color && (
                              <div
                                className="w-6 h-6 rounded-full border-2 border-border ml-auto mt-1"
                                style={{ backgroundColor: variant.color }}
                              />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="font-bold text-lg">{product.name}</h1>
              <p className="text-sm text-muted-foreground">
                {variants[selectedVariant].name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSaved(!isSaved)}
            >
              <Heart
                className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : ""}`}
              />
            </Button>
            <Button variant="ghost" size="icon">
              <Share2 className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Bookmark className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left - 3D Viewer & Gallery */}
          <div className="lg:col-span-7 space-y-4">
            {/* 3D Viewer */}
            <Card className="overflow-hidden">
              <div className="aspect-square relative bg-muted">
                <ThreeDViewer
                  autoRotate
                  showControls
                  modelType="torus"
                  className="h-full"
                />

                {/* Overlay Actions */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <Button size="sm" className="gap-2 shadow-lg">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                  <Button size="sm" variant="secondary" className="gap-2 shadow-lg">
                    <Palette className="w-4 h-4" />
                    Customize
                  </Button>
                </div>
              </div>
            </Card>

            {/* Image Gallery */}
            <div className="grid grid-cols-4 gap-3">
              {productImages.map((image, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                  onClick={() => {
                    setCurrentImageIndex(index);
                    setImagePreviewOpen(true);
                  }}
                >
                  <img
                    src={image}
                    alt={`Product view ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right - Product Info */}
          <div className="lg:col-span-5 space-y-6">
            {/* Price & Actions */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-bold">
                    {variants[selectedVariant].price}
                  </span>
                  <span className="text-lg text-muted-foreground line-through">
                    ${(parseFloat(variants[selectedVariant].price.replace("$", "")) * 1.3).toFixed(2)}
                  </span>
                  <Badge variant="secondary" className="bg-green-500/10 text-green-500">
                    23% OFF
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="w-5 h-5 fill-yellow-500 text-yellow-500"
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold">{averageRating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">
                    ({product.ratings?.length || 0} reviews)
                  </span>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Button size="lg" className="w-full gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </Button>
                  <Button size="lg" variant="outline" className="w-full gap-2">
                    <Download className="w-5 h-5" />
                    Buy Now - Instant Download
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="w-4 h-4" />
                    <span>{product.stats?.downloads || 0} views</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Download className="w-4 h-4" />
                    <span>{product.stats?.downloads || 0} downloads</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Creator Info */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold">Creator</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Link to={`/profile/${product.creator.username}`}>
                    <div className="flex items-center gap-3 group">
                      <Avatar className="w-12 h-12 border-2 border-primary/20">
                        <AvatarImage src={product.creator.avatar} />
                        <AvatarFallback>{product.creator.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold group-hover:text-primary">
                          {product.creator.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          @{product.creator.username}
                        </p>
                      </div>
                    </div>
                  </Link>
                  <Button size="sm">Follow</Button>
                </div>
                <Separator />
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold">128</p>
                    <p className="text-xs text-muted-foreground">Designs</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">5.4K</p>
                    <p className="text-xs text-muted-foreground">Followers</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">4.9</p>
                    <p className="text-xs text-muted-foreground">Rating</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <InfoRow icon={Package} label="File Format" value="GLB, OBJ, FBX" />
                <InfoRow icon={Truck} label="Delivery" value="Instant Digital Download" />
                <InfoRow icon={CreditCard} label="Payment" value="Stripe, PayPal, Crypto" />
                <InfoRow icon={RefreshCw} label="Returns" value="30-Day Money Back" />
                <InfoRow icon={Shield} label="License" value="Commercial Use Allowed" />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="mt-8 space-y-6">
          <Tabs defaultValue="description">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="forks">Forks & Versions</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({product.ratings?.length || 0})</TabsTrigger>
              <TabsTrigger value="policy">Policies</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="prose prose-neutral dark:prose-invert max-w-none">
                    <h3>Product Description</h3>
                    <p>{product.description || "No description available."}</p>
                    <h4>Features</h4>
                    <ul>
                      <li>High-quality 3D model optimized for web and games</li>
                      <li>PBR materials with 4K textures included</li>
                      <li>Multiple file formats: GLB, OBJ, FBX, BLEND</li>
                      <li>UV unwrapped and ready for customization</li>
                      <li>Clean topology with quad-based mesh</li>
                      <li>Commercial license included</li>
                    </ul>
                    <h4>Technical Specifications</h4>
                    <ul>
                      <li>Polygons: 12,450</li>
                      <li>Vertices: 11,892</li>
                      <li>Textures: Albedo, Normal, Roughness, Metallic</li>
                      <li>Texture Resolution: 4096x4096</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="forks" className="mt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <GitBranch className="w-5 h-5" />
                  <span>This design has 12 forks and 3 versions</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((fork) => (
                    <Link key={fork} to={`/product/fork-${fork}`}>
                      <Card className="cursor-pointer hover:border-primary transition-colors">
                        <div className="aspect-video bg-muted" />
                        <CardContent className="pt-4">
                          <h4 className="font-semibold mb-2">Variant {fork} - Modified</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=Fork${fork}`} />
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <span>by User{fork}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6 space-y-6">
              {/* Rating Summary */}
              <Card>
                <CardContent className="pt-6">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="text-center">
                      <p className="text-6xl font-bold">{averageRating.toFixed(1)}</p>
                      <div className="flex items-center justify-center gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className="w-6 h-6 fill-yellow-500 text-yellow-500" />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{product.ratings?.length || 0} reviews</p>
                    </div>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((stars) => (
                        <div key={stars} className="flex items-center gap-3">
                          <span className="text-sm w-8">{stars} ★</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-yellow-500"
                              style={{ width: `${stars === 5 ? 70 : stars === 4 ? 20 : 5}%` }}
                            />
                          </div>
                          <span className="text-sm text-muted-foreground w-12">
                            {stars === 5 ? 164 : stars === 4 ? 47 : 12}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Write Review */}
              <Card>
                <CardHeader>
                  <h3 className="font-semibold">Write a Review</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Your Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-6 h-6 cursor-pointer transition-colors ${
                            star <= rating
                              ? "fill-yellow-500 text-yellow-500"
                              : "text-muted-foreground"
                          }`}
                          onClick={() => setRating(star)}
                        />
                      ))}
                    </div>
                  </div>
                  <Textarea placeholder="Share your experience with this product..." rows={4} />
                  <Button>Submit Review</Button>
                </CardContent>
              </Card>

              {/* Reviews List */}
              <div className="space-y-4">
                {product.ratings?.map((review: any, index: number) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={review.user?.avatar} />
                            <AvatarFallback>{review.user?.username?.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{review.user?.username}</p>
                            <p className="text-sm text-muted-foreground">Recently</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= review.rating
                                  ? "fill-yellow-500 text-yellow-500"
                                  : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted-foreground mb-3">{review.review || "No review text."}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <Button variant="ghost" size="sm" className="gap-2">
                          <ThumbsUp className="w-4 h-4" />
                          Helpful (0)
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <MessageSquare className="w-4 h-4" />
                          Reply
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="policy" className="mt-6">
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <h3 className="font-semibold flex items-center gap-2">
                      <Truck className="w-5 h-5" />
                      Delivery Information
                    </h3>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <p>• Instant digital download after purchase</p>
                    <p>• Access to all file formats immediately</p>
                    <p>• Lifetime download access from your account</p>
                    <p>• Free updates to the model</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h3 className="font-semibold flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Payment Methods
                    </h3>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <p>• Credit/Debit Cards (Visa, Mastercard, Amex)</p>
                    <p>• PayPal</p>
                    <p>• Cryptocurrency (BTC, ETH, USDC)</p>
                    <p>• Bank Transfer (for bulk orders)</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h3 className="font-semibold flex items-center gap-2">
                      <RefreshCw className="w-5 h-5" />
                      Return & Refund Policy
                    </h3>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <p>• 30-day money-back guarantee</p>
                    <p>• Full refund if product doesn't match description</p>
                    <p>• Technical issues covered by support team</p>
                    <p>• No questions asked within first 7 days</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h3 className="font-semibold flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      License & Usage Rights
                    </h3>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <p>• Commercial use allowed</p>
                    <p>• Unlimited projects and reproductions</p>
                    <p>• Resale of original files prohibited</p>
                    <p>• Attribution appreciated but not required</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Similar Products */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Similar Products</h2>
            <ScrollArea className="w-full">
              <div className="flex gap-4 pb-4">
                {similarProducts.map((product: typeof similarProducts[0]) => (
                  <Link key={product.id} to={`/product/${product.id}`}>
                    <Card className="min-w-[280px] cursor-pointer hover:border-primary transition-colors">
                      <div className="aspect-square bg-muted">
                        <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                      </div>
                      <CardContent className="pt-4">
                        <h4 className="font-semibold mb-2">{product.title}</h4>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-lg">{product.price}</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                            <span className="text-sm">{product.rating}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* You May Also Like */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">You May Also Like</h2>
            <ScrollArea className="w-full">
              <div className="flex gap-4 pb-4">
                {youMayLike.map((product: typeof youMayLike[0]) => (
                  <Link key={product.id} to={`/product/${product.id}`}>
                    <Card className="min-w-[280px] cursor-pointer hover:border-primary transition-colors">
                      <div className="aspect-square bg-muted">
                        <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                      </div>
                      <CardContent className="pt-4">
                        <h4 className="font-semibold mb-2">{product.title}</h4>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-lg">{product.price}</span>
                          <Badge variant="secondary">{product.category}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>

      {/* Image Preview Dialog */}
      <Dialog open={imagePreviewOpen} onOpenChange={setImagePreviewOpen}>
        <DialogContent className="max-w-[90vw] max-h-[90vh] p-0 border-0">
          <DialogDescription className="sr-only">
            Product image gallery preview
          </DialogDescription>
          <div className="relative w-full h-full bg-black/95">
            <DialogClose className="absolute top-4 right-4 z-50">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <X className="w-6 h-6" />
              </Button>
            </DialogClose>

            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/20"
              onClick={prevImage}
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-50 text-white hover:bg-white/20"
              onClick={nextImage}
            >
              <ChevronRight className="w-8 h-8" />
            </Button>

            <div className="flex items-center justify-center h-[85vh]">
              <img
                src={productImages[currentImageIndex]}
                alt={`Product view ${currentImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {productImages.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImageIndex ? "bg-white w-8" : "bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <span className="font-medium">{value}</span>
    </div>
  );
}

// Mock Data for related products
const similarProducts = [
  {
    id: "1",
    title: "Modern Tea Cup Set",
    price: "$19.99",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&h=400&fit=crop",
  },
  {
    id: "2",
    title: "Ceramic Bowl Collection",
    price: "$29.99",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400&h=400&fit=crop",
  },
  {
    id: "3",
    title: "Glass Tumbler Set",
    price: "$22.99",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop",
  },
  {
    id: "4",
    title: "Espresso Cup Collection",
    price: "$18.99",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop",
  },
];

const youMayLike = [
  {
    id: "1",
    title: "Wooden Coaster Set",
    price: "$12.99",
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1595854341625-f33ee0afa2d1?w=400&h=400&fit=crop",
  },
  {
    id: "2",
    title: "Minimalist Vase",
    price: "$34.99",
    category: "Home Decor",
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400&h=400&fit=crop",
  },
  {
    id: "3",
    title: "Ceramic Plate Set",
    price: "$45.99",
    category: "Tableware",
    image: "https://images.unsplash.com/photo-1584990347449-39b4aa01c7e7?w=400&h=400&fit=crop",
  },
  {
    id: "4",
    title: "Kitchen Organizer",
    price: "$28.99",
    category: "Storage",
    image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=400&h=400&fit=crop",
  },
];
