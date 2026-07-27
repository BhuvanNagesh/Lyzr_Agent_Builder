"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <div className="btn-ghost btn-icon p-1.5" style={{ width: 32, height: 32 }} />;

  return (
    <button
      onClick={toggleTheme}
      className="btn-ghost btn-icon p-1.5"
      title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
      aria-label={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
    >
      {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}