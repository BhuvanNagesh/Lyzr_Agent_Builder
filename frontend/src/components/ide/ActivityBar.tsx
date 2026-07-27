"use client";

import React from "react";

export interface ActivityBarItem {
  id: "explorer" | "settings";
  icon: React.ReactNode;
  tooltip: string;
  badge?: string;
}

interface ActivityBarProps {
  items: ActivityBarItem[];
  activeView: "explorer" | "settings";
  onViewChange: (view: "explorer" | "settings") => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
}

export const ActivityBar: React.FC<ActivityBarProps> = ({ items, activeView, onViewChange, showSidebar, onToggleSidebar }) => {
  return (
    <div
      className="flex flex-col"
      style={{
        width: "var(--activity-bar-width)",
        background: "var(--bg-primary)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "8px 0",
        gap: 2,
        flexShrink: 0,
        zIndex: 10,
      }}
      role="navigation"
      aria-label="Activity Bar"
    >
      <div className="flex flex-col gap-1">
        {items.map((item) => (
          <ActivityBarButton
            key={item.id}
            item={item}
            isActive={activeView === item.id && showSidebar}
            onClick={() => {
              if (showSidebar && activeView === item.id) {
                onToggleSidebar();
              } else {
                onViewChange(item.id);
                if (!showSidebar) onToggleSidebar();
              }
            }}
          />
        ))}
      </div>

      <div className="flex-1" />
    </div>
  );
};

function ActivityBarButton({ item, isActive, onClick }: { item: ActivityBarItem; isActive: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={item.tooltip}
      style={{
        width: 36,
        height: 36,
        borderRadius: "var(--radius-md)",
        border: "none",
        background: isActive ? "var(--brand)" : "transparent",
        color: isActive ? "#fff" : "var(--text-muted)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        transition: "background 0.15s, color 0.15s, transform 0.15s",
        fontSize: 16,
        lineHeight: 1,
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = "var(--bg-hover)";
          e.currentTarget.style.transform = "scale(1.05)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.transform = "scale(1)";
        }
      }}
      aria-label={item.tooltip}
      aria-pressed={isActive}
    >
      {item.icon}
      {item.badge && (
        <span
          style={{
            position: "absolute",
            top: -1,
            right: -1,
            minWidth: 14,
            height: 14,
            borderRadius: 7,
            background: "var(--brand)",
            color: "white",
            fontSize: 9,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 3px",
            border: "2px solid var(--bg-primary)",
          }}
        >
          {item.badge}
        </span>
      )}
    </button>
  );
}
