"use client";

import { useLayoutEffect, useState } from "react";

type Theme = "white" | "cobalt";

const STORAGE_KEY = "kerimov-text-theme";

function getStoredTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === "cobalt" ? "cobalt" : "white";
  } catch {
    return "white";
  }
}

export default function TextColorToggle({
  className = "",
}: {
  className?: string;
}) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useLayoutEffect(() => {
    const syncTheme = () => {
      const initialTheme = getStoredTheme();

      document.documentElement.dataset.theme = initialTheme;
      setTheme(initialTheme);
    };

    syncTheme();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        syncTheme();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const changeTheme = (nextTheme: Theme) => {
    document.documentElement.dataset.theme = nextTheme;

    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // The selected mode still works if browser storage is unavailable.
    }

    setTheme(nextTheme);
  };

  return (
    <div
      role="group"
      aria-label="Text color"
      className={`text-color-toggle ${className}`}
    >
      <button
        type="button"
        data-color="white"
        aria-pressed={theme === null ? undefined : theme === "white"}
        onClick={() => changeTheme("white")}
      >
        White<span aria-hidden="true">,</span>
      </button>

      <button
        type="button"
        data-color="cobalt"
        aria-pressed={theme === null ? undefined : theme === "cobalt"}
        onClick={() => changeTheme("cobalt")}
      >
        Cobalt
      </button>
    </div>
  );
}
