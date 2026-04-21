// components/Navigation.tsx
// Profile button → navigates to /profile/:username using the logged-in user's
// username from useAuth(), so it always loads the correct own profile.
// Other users' profiles are linked from their username across the app
// via <Link to={`/profile/${username}`}> — same route, different param.

import logo from "@/assets/icons/logo.svg";
import { Link, useLocation } from "react-router";
import {
  Home,
  Palette,
  ShoppingBag,
  Users,
  Bell,
  Search,
  User,
  Moon,
  Sun,
  Wallet,
  LogOut,
  Settings,
} from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useState, useEffect, type ElementType } from "react";
import { useAuth } from "../../hooks/useAuth";

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isScrolled, setIsScrolled] = useState(false);

  // ── Scroll detection: applies frosted-glass style when page is scrolled ──
  // Why: scroll handler is cheap; cleanup prevents memory leaks
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── Theme toggle: adds/removes "dark" class on <html> ────────────────────
  // Why: Tailwind dark-mode uses `class` strategy — toggling the class is enough
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // ── Active link helper ────────────────────────────────────────────────────
  // Why: startsWith handles nested routes like /marketplace/product-id
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-border shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ────────────────────────────────────────────────────── */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all group-hover:scale-105">
              <img src={logo} alt="Logo" className="w-8 h-8 rounded-full" />
            </div>
            <span className="pr-12 text-xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
              Custom Forge
            </span>
          </Link>

          {/* ── Desktop Nav Links ────────────────────────────────────────── */}
          <div className="hidden md:flex items-center space-x-1">
            <NavLink to="/" icon={Home} label="Home" active={isActive("/")} exact />
            <NavLink to="/editor" icon={Palette} label="Editor" active={isActive("/editor")} />
            <NavLink to="/marketplace" icon={ShoppingBag} label="Marketplace" active={isActive("/marketplace")} />
            <NavLink to="/community" icon={Users} label="Community" active={isActive("/community")} />
          </div>

          {/* ── Search Bar (Desktop) ─────────────────────────────────────── */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search designs, creators..."
                className="pl-10 bg-muted/50 border-border/50 focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* ── Right Actions ────────────────────────────────────────────── */}
          <div className="flex items-center space-x-3">

            {/* Theme toggle */}
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            {isAuthenticated ? (
              /* ── Logged-in view ─────────────────────────────────────── */
              <>
                {/* Wallet balance */}
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden sm:flex items-center space-x-2 border-primary/20"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="font-semibold">
                    ${user?.earnings?.toFixed(2) || "0.00"}
                  </span>
                </Button>

                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="w-5 h-5" />
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-[#6366F1]">
                    0
                  </Badge>
                </Button>

                {/* Avatar dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Avatar className="w-9 h-9 border-2 border-primary/20">
                        {/* AvatarImage: renders Cloudinary avatar URL if set */}
                        {user?.avatar && (
                          <AvatarImage src={user.avatar} alt={user.username} />
                        )}
                        <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white font-semibold">
                          {user?.username?.substring(0, 2).toUpperCase() || "US"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-56">
                    {/* User info header */}
                    <div className="px-2 py-3 border-b border-border">
                      <p className="text-sm font-semibold">{user?.displayName || user?.username}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>

                    {/* Profile link — uses auth user's username as the route param */}
                    {/* Why: /profile/:username is the single route for all profiles;
                            passing own username makes the server return own data */}
                    <DropdownMenuItem asChild>
                      <Link
                        to={`/profile/${user?.username}`}
                        className="cursor-pointer"
                      >
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem>
                      <Wallet className="w-4 h-4 mr-2" />
                      Wallet & Earnings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/settings" className="cursor-pointer">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => logout()}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              /* ── Logged-out view ────────────────────────────────────── */
              <div className="flex items-center space-x-2">
                <Button variant="ghost" asChild>
                  <Link to="/login">Log in</Link>
                </Button>
                <Button className="bg-[#6366F1] hover:bg-[#4F46E5]" asChild>
                  <Link to="/login?mode=signup">Sign up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

// ─── NavLink helper ───────────────────────────────────────────────────────────
interface NavLinkProps {
  to: string;
  icon: ElementType;
  label: string;
  active: boolean;
  exact?: boolean;
}

function NavLink({ to, icon: Icon, label, active, exact = false }: NavLinkProps) {
  const location = useLocation();
  // exact=true: only highlight Home when exactly on "/"
  const actuallyActive = exact ? location.pathname === to : active;
  return (
    <Link to={to}>
      <Button
        variant="ghost"
        className={`flex items-center space-x-2 transition-all ${
          actuallyActive
            ? "bg-primary/10 text-primary hover:bg-primary/20"
            : "hover:bg-muted"
        }`}
      >
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </Button>
    </Link>
  );
}