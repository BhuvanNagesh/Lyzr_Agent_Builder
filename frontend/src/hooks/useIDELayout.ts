"use client";

import { useState, useEffect, useCallback } from "react";

interface LayoutState {
  sidebarWidth: number;
  panelHeight: number;
  showSidebar: boolean;
  showPanel: boolean;
  activeSidebarView: "explorer" | "debug" | "settings";
  activePanelView: "terminal" | "output" | "problems" | "sandbox-chat";
}

const DEFAULT_STATE: LayoutState = {
  sidebarWidth: 280,
  panelHeight: 200,
  showSidebar: true,
  showPanel: true,
  activeSidebarView: "explorer",
  activePanelView: "sandbox-chat",
};

export function useIDELayout() {
  const [state, setState] = useState<LayoutState>(() => {
    if (typeof window === "undefined") return DEFAULT_STATE;
    try {
      const saved = localStorage.getItem("hdevs-ide-layout");
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("hdevs-ide-layout", JSON.stringify(state));
    } catch { }
  }, [state]);

  const updateState = useCallback((updates: Partial<LayoutState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const registerShortcut = useCallback((keys: string, callback: () => void) => {
    useEffect(() => {
      const handler = (e: KeyboardEvent) => {
        const parts = keys.toLowerCase().split("+");
        const match = parts.every((part) => {
          if (part === "ctrl" || part === "cmd") return e.ctrlKey || e.metaKey;
          if (part === "shift") return e.shiftKey;
          if (part === "alt") return e.altKey;
          return e.key.toLowerCase() === part;
        });
        if (match) {
          e.preventDefault();
          callback();
        }
      };
      window.addEventListener("keydown", handler);
      return () => window.removeEventListener("keydown", handler);
    }, [keys, callback]);
  }, []);

  return {
    ...state,
    setSidebarWidth: (width: number) => updateState({ sidebarWidth: width }),
    setPanelHeight: (height: number) => updateState({ panelHeight: height }),
    setShowSidebar: (show: boolean) => updateState({ showSidebar: show }),
    setShowPanel: (show: boolean) => updateState({ showPanel: show }),
    setActiveSidebarView: (view: LayoutState["activeSidebarView"]) => updateState({ activeSidebarView: view }),
    setActivePanelView: (view: LayoutState["activePanelView"]) => updateState({ activePanelView: view }),
    registerShortcut,
  };
}