import { useState } from "react";
import { Link, useLocation } from "react-router";
import { Home, Palette, ShoppingBag, Users, X } from "lucide-react";
import { Button } from "./ui/button";

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/editor", icon: Palette, label: "Editor" },
    { path: "/marketplace", icon: ShoppingBag, label: "Marketplace" },
    { path: "/community", icon: Users, label: "Community" },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border shadow-2xl">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all ${
              isActive(path)
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
