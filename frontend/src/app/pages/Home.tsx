import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import { ThreeDViewer } from '../components/ThreeDViewer';
import usePublicModels from '../../hooks/usePublicModels';
import {
  Palette,
  GitBranch,
  ShoppingBag,
  Users,
  Zap,
  Shield,
  TrendingUp,
  Award,
  ArrowRight,
  Sparkles,
  DollarSign,
} from "lucide-react";

// ─── Cycling 3D Hero Viewer ──────────────────────────────────────────────────
function CyclingHeroViewer() {
  const { models, loading } = usePublicModels();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (models.length === 0) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % models.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [models]);

  if (loading || models.length === 0) return <div className="loading-shimmer h-full w-full rounded-lg bg-muted animate-pulse" />;

  const currentModel = models[activeIndex];

  return (
    <div className="relative w-full h-full">
      {/* Native Three.js rendering instead of iframes */}
      <ThreeDViewer modelUrl={currentModel?.modelUrl} /> 
      
      {/* Overlay for interaction */}
      <div className="absolute inset-0 z-10" />
    </div>
  );
}

export function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#6366F1]/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6]/20 rounded-full blur-3xl animate-pulse delay-700" />
        </div>

        <div className="max-w-[1440px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                <Sparkles className="w-3 h-3 mr-1" />
                Democratizing 3D Product Design
              </Badge>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">
                  Create, Remix, Earn
                </span>
                <br />
                <span className="text-foreground">Fairly Together</span>
              </h1>

              <p className="text-xl text-muted-foreground max-w-xl">
                The first collaborative 3D product customization platform with transparent royalty
                sharing. Like GitHub, but for product design.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/editor">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:opacity-90 shadow-lg hover:shadow-xl transition-all group"
                  >
                    Start Designing Free
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/marketplace">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-primary/20 hover:border-primary/40"
                  >
                    Browse Marketplace
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-8 pt-4">
                <div>
                  <p className="text-3xl font-bold text-foreground">10K+</p>
                  <p className="text-sm text-muted-foreground">Designs Created</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">500+</p>
                  <p className="text-sm text-muted-foreground">Active Creators</p>
                </div>
                <div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-[#10B981] to-[#10B981] bg-clip-text text-transparent">
                    $2M+
                  </p>
                  <p className="text-sm text-muted-foreground">Fair Royalties Paid</p>
                </div>
              </div>
            </div>

            {/* Right - Cycling 3D Demo */}
            <div className="relative">
              <div className="aspect-square w-full max-w-2xl mx-auto relative">
                <CyclingHeroViewer />

                {/* Floating info cards — sit above the overlay (z-20) */}
                <div className="absolute top-1/4 -left-4 z-20 bg-card/90 backdrop-blur-sm border border-primary/20 rounded-lg p-3 shadow-xl animate-float">
                  <p className="text-xs font-semibold text-primary">Real-time Rendering</p>
                  <p className="text-2xl font-bold">60 FPS</p>
                </div>

                <div
                  className="absolute bottom-1/4 -right-4 z-20 bg-card/90 backdrop-blur-sm border border-[#10B981]/20 rounded-lg p-3 shadow-xl animate-float"
                  style={{ animationDelay: "1s" }}
                >
                  <p className="text-xs font-semibold text-[#10B981]">WebGL 2.0</p>
                  <p className="text-2xl font-bold">Powered</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Zap className="w-3 h-3 mr-1" />
              Platform Features
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
                Succeed
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A complete ecosystem for creating, collaborating, and monetizing 3D product designs
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={Palette}
              title="Intuitive 3D Editor"
              description="Browser-based WebGL editor with drag-and-drop parts, PBR materials, and real-time rendering"
              gradient="from-[#6366F1] to-[#8B5CF6]"
            />
            <FeatureCard
              icon={GitBranch}
              title="Royalty Remix System"
              description="Fork designs with automatic attribution and fair revenue sharing across all contributors"
              gradient="from-[#8B5CF6] to-[#EC4899]"
            />
            <FeatureCard
              icon={ShoppingBag}
              title="Global Marketplace"
              description="Sell your designs worldwide with transparent pricing and instant payouts"
              gradient="from-[#EC4899] to-[#EF4444]"
            />
            <FeatureCard
              icon={Users}
              title="Live Collaboration"
              description="Real-time co-editing with version control, comments, and permission management"
              gradient="from-[#10B981] to-[#6366F1]"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              Simple Process
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">How this Platform Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From idea to earnings in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number={1}
              title="Create or Remix"
              description="Start from scratch or fork an existing design. Our 3D editor makes it easy to customize every detail."
              icon={Palette}
            />
            <StepCard
              number={2}
              title="Publish & Share"
              description="Set your royalty terms and publish. Enable remixing to earn from derivative designs."
              icon={TrendingUp}
            />
            <StepCard
              number={3}
              title="Earn Passively"
              description="Get paid for every sale, plus ongoing royalties from designs that build on yours."
              icon={DollarSign}
            />
          </div>
        </div>
      </section>

      {/* Trust & Security */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
                <Shield className="w-3 h-3 mr-1" />
                Built on Trust
              </Badge>
              <h2 className="text-4xl sm:text-5xl font-bold mb-6">
                Transparent Royalties,
                <br />
                <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
                  Protected Rights
                </span>
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Every design has an immutable attribution chain. Our algorithm automatically
                calculates fair compensation for all contributors based on modification depth and
                quality.
              </p>
              <ul className="space-y-4">
                <TrustItem text="Blockchain-backed attribution (coming soon)" />
                <TrustItem text="Transparent royalty calculations" />
                <TrustItem text="Instant payouts via Stripe" />
                <TrustItem text="Community-driven dispute resolution" />
              </ul>
            </div>

            <div className="relative">
              <Card className="p-8 bg-gradient-to-br from-card to-muted/20 border-primary/10 shadow-2xl">
                <h3 className="text-2xl font-bold mb-6">Revenue Distribution Example</h3>
                <div className="space-y-4">
                  <RevenueBar
                    label="Original Creator"
                    percentage={50}
                    amount="$19.80"
                    color="bg-[#6366F1]"
                  />
                  <RevenueBar
                    label="Derivative Creator 1"
                    percentage={35}
                    amount="$13.86"
                    color="bg-[#8B5CF6]"
                  />
                  <RevenueBar
                    label="Derivative Creator 2"
                    percentage={15}
                    amount="$5.94"
                    color="bg-[#EC4899]"
                  />
                </div>
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Platform Fee (12%)</span>
                    <span className="font-semibold">$2.70</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto">
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] border-0 text-white">
            <CardContent className="p-12 sm:p-16 text-center">
              <Award className="w-16 h-16 mx-auto mb-6 opacity-90" />
              <h2 className="text-4xl sm:text-5xl font-bold mb-6">
                Ready to Join the Creator Economy?
              </h2>
              <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
                Start designing today and be part of a fair, transparent marketplace where creators
                thrive together.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/editor">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-white text-[#6366F1] hover:bg-white/90 shadow-xl group"
                  >
                    Launch Editor
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/editor" className="hover:text-foreground transition-colors">
                    3D Editor
                  </Link>
                </li>
                <li>
                  <Link to="/marketplace" className="hover:text-foreground transition-colors">
                    Marketplace
                  </Link>
                </li>
                <li>Pricing</li>
                <li>Features</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/community" className="hover:text-foreground transition-colors">
                    Forums
                  </Link>
                </li>
                <li>Discord</li>
                <li>Creators</li>
                <li>Blog</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Documentation</li>
                <li>Tutorials</li>
                <li>API</li>
                <li>Support</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>About</li>
                <li>Careers</li>
                <li>Privacy</li>
                <li>Terms</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © by Team Tech Titans. All rights reserved 2026.
            </p>
            <div className="flex space-x-6 mt-4 sm:mt-0">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Twitter
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                GitHub
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Discord
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Sub-components (unchanged) ──────────────────────────────────────────────

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  gradient: string;
}

function FeatureCard({ icon: Icon, title, description, gradient }: FeatureCardProps) {
  return (
    <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-border/50 hover:border-primary/20 bg-card">
      <CardContent className="p-6">
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

interface StepCardProps {
  number: number;
  title: string;
  description: string;
  icon: React.ElementType;
}

function StepCard({ number, title, description, icon: Icon }: StepCardProps) {
  return (
    <div className="relative">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-bold text-lg shadow-lg">
            {number}
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Icon className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-semibold">{title}</h3>
          </div>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}

function TrustItem({ text }: { text: string }) {
  return (
    <li className="flex items-center space-x-3">
      <div className="w-6 h-6 rounded-full bg-[#10B981]/20 flex items-center justify-center flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-[#10B981]" />
      </div>
      <span className="text-foreground">{text}</span>
    </li>
  );
}

interface RevenueBarProps {
  label: string;
  percentage: number;
  amount: string;
  color: string;
}

function RevenueBar({ label, percentage, amount, color }: RevenueBarProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm font-bold">{amount}</span>
      </div>
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}