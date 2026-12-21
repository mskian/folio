import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { client } from "./lib/client";
import { router } from "./router";
import "@fontsource-variable/mozilla-text";
import "./styles/base.css";
import "./styles/tags.css";
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
