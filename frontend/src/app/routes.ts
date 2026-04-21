import { createBrowserRouter } from "react-router";
import { Root } from "./pages/Root";
import { Home } from "./pages/Home";
import { Editor } from "./pages/Editor";
import { Marketplace } from "./pages/Marketplace";
import { ProductDetail } from "./pages/ProductDetail";
import { Community } from "./pages/Community";
import { Profile } from "./pages/Profile";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { ComponentShowcase } from "./pages/ComponentShowcase";
import { NotFound } from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "dashboard", Component: Dashboard },
      { path: "editor", Component: Editor },
      { path: "editor/:designId", Component: Editor },
      { path: "marketplace", Component: Marketplace },
      { path: "marketplace/:productId", Component: ProductDetail },
      { path: "product/:productId", Component: ProductDetail },
      { path: "community", Component: Community },
      { path: "profile/:username", Component: Profile },
      { path: "login", Component: Login },
      { path: "showcase", Component: ComponentShowcase },
      { path: "*", Component: NotFound },
    ],
  },
]);