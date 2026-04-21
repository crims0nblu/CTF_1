import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Slider } from "../components/ui/slider";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Progress } from "../components/ui/progress";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { ThreeDViewer } from "../components/ThreeDViewer";
import {
  Palette,
  Sparkles,
  TrendingUp,
  Award,
  Heart,
  Star,
  GitBranch,
} from "lucide-react";

export function ComponentShowcase() {
  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
              Component Showcase
            </span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Complete design system and component library for Custom Forge
          </p>
        </div>

        <div className="space-y-12">
          {/* Colors */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Color Palette</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ColorSwatch color="#6366F1" name="Primary" />
              <ColorSwatch color="#8B5CF6" name="Purple Accent" />
              <ColorSwatch color="#10B981" name="Success" />
              <ColorSwatch color="#EC4899" name="Pink Accent" />
              <ColorSwatch color="#0F0F23" name="Dark BG" />
              <ColorSwatch color="#1A1A35" name="Card BG" />
              <ColorSwatch color="#2A2A45" name="Muted" />
              <ColorSwatch color="#EF4444" name="Destructive" />
            </div>
          </section>

          {/* Typography */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Typography</h2>
            <Card>
              <CardContent className="p-8 space-y-4">
                <h1 className="text-5xl font-bold">Heading 1 - 48px Bold</h1>
                <h2 className="text-4xl font-bold">Heading 2 - 36px Bold</h2>
                <h3 className="text-3xl font-semibold">Heading 3 - 30px Semibold</h3>
                <h4 className="text-2xl font-semibold">Heading 4 - 24px Semibold</h4>
                <p className="text-lg">Body Large - 18px Regular</p>
                <p className="text-base">Body Base - 16px Regular</p>
                <p className="text-sm text-muted-foreground">Body Small - 14px Muted</p>
                <p className="text-xs text-muted-foreground">Caption - 12px Muted</p>
              </CardContent>
            </Card>
          </section>

          {/* Buttons */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Buttons</h2>
            <Card>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-muted-foreground">Primary Variants</p>
                  <div className="flex flex-wrap gap-3">
                    <Button className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]">
                      Gradient Primary
                    </Button>
                    <Button>Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="destructive">Destructive</Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-muted-foreground">Sizes</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="default">Default</Button>
                    <Button size="lg">Large</Button>
                    <Button size="icon">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-muted-foreground">With Icons</p>
                  <div className="flex flex-wrap gap-3">
                    <Button>
                      <Sparkles className="w-4 h-4 mr-2" />
                      With Icon
                    </Button>
                    <Button variant="outline">
                      <GitBranch className="w-4 h-4 mr-2" />
                      Remix This
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Badges */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Badges</h2>
            <Card>
              <CardContent className="p-8">
                <div className="flex flex-wrap gap-3">
                  <Badge className="bg-primary">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Primary
                  </Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                  <Badge variant="destructive">Destructive</Badge>
                  <Badge className="bg-[#10B981]">
                    <Award className="w-3 h-3 mr-1" />
                    Success
                  </Badge>
                  <Badge className="bg-[#EC4899]">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Trending
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Cards */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Cards</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Card</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Cards are the primary container component with subtle shadows and rounded
                    corners.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Palette className="w-5 h-5 mr-2 text-primary" />
                    Gradient Card
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Cards can have gradient backgrounds and colored borders for emphasis.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Form Elements */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Form Elements</h2>
            <Card>
              <CardContent className="p-8 space-y-6">
                <div>
                  <label className="text-sm font-semibold mb-2 block">Input</label>
                  <Input placeholder="Enter text..." />
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">Slider</label>
                  <Slider defaultValue={[60]} min={0} max={100} step={5} />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold">Switch</label>
                  <Switch defaultChecked />
                </div>

                <div>
                  <label className="text-sm font-semibold mb-2 block">Progress</label>
                  <Progress value={65} />
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Tabs */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Tabs</h2>
            <Card>
              <CardContent className="p-8">
                <Tabs defaultValue="tab1">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
                    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
                    <TabsTrigger value="tab3">Tab 3</TabsTrigger>
                  </TabsList>
                  <TabsContent value="tab1" className="mt-6">
                    <p className="text-muted-foreground">Content for tab 1</p>
                  </TabsContent>
                  <TabsContent value="tab2" className="mt-6">
                    <p className="text-muted-foreground">Content for tab 2</p>
                  </TabsContent>
                  <TabsContent value="tab3" className="mt-6">
                    <p className="text-muted-foreground">Content for tab 3</p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </section>

          {/* Avatars */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Avatars</h2>
            <Card>
              <CardContent className="p-8">
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white text-xl">
                      JD
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-gradient-to-br from-[#10B981] to-[#6366F1] text-white">
                      SD
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-gradient-to-br from-[#EC4899] to-[#8B5CF6] text-white text-sm">
                      TC
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white text-xs">
                      MS
                    </AvatarFallback>
                  </Avatar>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* 3D Viewer */}
          <section>
            <h2 className="text-3xl font-bold mb-6">3D Viewer Component</h2>
            <Card>
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-semibold mb-3">Cube</p>
                    <div className="aspect-square">
                      <ThreeDViewer modelType="cube" showControls autoRotate />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-3">Torus (Auto-Rotate)</p>
                    <div className="aspect-square">
                      <ThreeDViewer modelType="torus" showControls autoRotate />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Icons */}
          <section>
            <h2 className="text-3xl font-bold mb-6">Icon Library (Lucide)</h2>
            <Card>
              <CardContent className="p-8">
                <div className="grid grid-cols-4 md:grid-cols-8 gap-6 text-center">
                  <IconDemo icon={Palette} label="Palette" />
                  <IconDemo icon={Sparkles} label="Sparkles" />
                  <IconDemo icon={TrendingUp} label="Trending" />
                  <IconDemo icon={Award} label="Award" />
                  <IconDemo icon={Heart} label="Heart" />
                  <IconDemo icon={Star} label="Star" />
                  <IconDemo icon={GitBranch} label="Branch" />
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

function ColorSwatch({ color, name }: { color: string; name: string }) {
  return (
    <div className="group cursor-pointer">
      <div
        className="h-24 rounded-xl shadow-lg group-hover:shadow-2xl transition-all group-hover:scale-105"
        style={{ backgroundColor: color }}
      />
      <p className="text-sm font-semibold mt-2">{name}</p>
      <p className="text-xs text-muted-foreground">{color}</p>
    </div>
  );
}

function IconDemo({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="group cursor-pointer">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary/20 transition-colors group-hover:scale-110">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
