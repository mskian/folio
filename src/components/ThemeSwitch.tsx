import { Monitor, Sun, Moon, Eclipse } from "lucide-react";
import { useSyncExternalStore } from "react";
declare global {
  interface Window {
    setFolioTheme: (value: string) => void;
  }
}
const themes = [
  ["System", Monitor],
  ["Light", Sun],
  ["Dark", Moon],
  ["AMOLED", Eclipse],
] as const;
function subscribe(fn: () => void) {
  window.addEventListener("folio-theme", fn);
  return () => window.removeEventListener("folio-theme", fn);
}
export function ThemeSwitch() {
  const choice = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.preference,
    () => "system",
  );
  return (
    <div role="group" aria-label="Theme" className="switch flex">
      {themes.map(([label, Icon]) => (
        <button
          key={label}
          title={label}
          aria-label={label}
          aria-pressed={choice === label.toLowerCase()}
          onClick={() => window.setFolioTheme(label.toLowerCase())}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}
