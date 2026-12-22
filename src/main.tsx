import { createRoot, hydrateRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { makeRouter } from "./router";
import "@fontsource-variable/mozilla-text";
import "./styles/base.css";
import "./styles/tags.css";

const root = document.getElementById("root");
if (!root) throw Error("Missing Folio root");

const router = makeRouter();
const params = new URLSearchParams(location.search);
const path = location.pathname.replace(/\/?$/, "/");
const matchesPage =
  root.dataset.hydrate === path &&
  root.hasChildNodes() &&
  !params.has("tag") &&
  !params.has("page");

async function start(container: HTMLElement) {
  await router.load();
  const failed = router.state.matches.find((match) => match.status === "error");
  if (failed && matchesPage) throw failed.error;
  const app = <RouterProvider router={router} />;
  if (matchesPage) {
    hydrateRoot(container, app, {
      onRecoverableError(error, info) {
        console.error("Folio hydration recovered", error, info.componentStack);
      },
    });
  } else {
    createRoot(container).render(app);
  }
}

start(root).catch((error) => {
  console.error("Folio could not initialize", error);
  const retry = document.createElement("button");
  retry.className = "badge";
  retry.textContent = "Retry loading Folio";
  retry.addEventListener("click", () => location.reload());
  root.prepend(retry);
});
