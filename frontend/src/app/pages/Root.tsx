import { Outlet } from "react-router";
import { Navigation } from "../components/Navigation";
import { MobileNav } from "../components/MobileNav";

export function Root() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pb-20 md:pb-0">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  );
}