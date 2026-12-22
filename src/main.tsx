import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import "@fontsource-variable/mozilla-text";
import "./styles/base.css";
import "./styles/tags.css";
const root = document.getElementById("root")!;
await router.load();
createRoot(root).render(<RouterProvider router={router} />);
