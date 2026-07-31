"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

interface SplitterProps {
  direction: "vertical" | "horizontal";
  size?: number;
  onDrag: (size: number) => void;
  minSize?: number;
}

export const Splitter: React.FC<SplitterProps> = ({
  direction,
  size = 4,
  onDrag,
  minSize = 50,
}) => {
  const [dragging, setDragging] = useState(false);
  const splitterRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startPos: number; startSize: number } | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const el = e.currentTarget;
    const sibling = el.previousElementSibling as HTMLElement | null;
    if (!sibling) return;
    const rect = sibling.getBoundingClientRect();
    const currentSize = direction === "vertical" ? rect.width : rect.height;
    const startPos = direction === "vertical" ? e.clientX : e.clientY;
    dragRef.current = { startPos, startSize: currentSize };
    setDragging(true);
    document.body.style.cursor = direction === "vertical" ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";
    document.body.classList.add("is-dragging-splitter");
  }, [direction]);

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const { startPos, startSize } = dragRef.current;
      const delta = direction === "vertical" ? e.clientX - startPos : startPos - e.clientY;
      const newSize = Math.max(minSize, startSize + delta);
      onDrag(newSize);
    };

    const handleMouseUp = () => {
      dragRef.current = null;
      setDragging(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.classList.remove("is-dragging-splitter");
    };

    const handleBlur = () => {
      dragRef.current = null;
      setDragging(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.classList.remove("is-dragging-splitter");
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleBlur);
      document.body.classList.remove("is-dragging-splitter");
    };
  }, [dragging, direction, minSize, onDrag]);

  const isVertical = direction === "vertical";

  return (
    <div
      ref={splitterRef}
      onMouseDown={handleMouseDown}
      role="separator"
      tabIndex={0}
      aria-label={isVertical ? "Resize sidebar" : "Resize panel"}
      style={{
        ...(isVertical
          ? { width: size, height: "100%", cursor: "col-resize" }
          : { height: size, width: "100%", cursor: "row-resize" }),
        flexShrink: 0,
        touchAction: "none",
        position: "relative",
        zIndex: 10,
      }}
      onMouseEnter={(e) => {
        const child = e.currentTarget.firstChild as HTMLElement;
        if (child) {
          child.style.background = "var(--accent)";
          if (isVertical) child.style.width = "3px";
          else child.style.height = "3px";
        }
      }}
      onMouseLeave={(e) => {
        if (dragging) return;
        const child = e.currentTarget.firstChild as HTMLElement;
        if (child) {
          child.style.background = "var(--border-secondary)";
          if (isVertical) child.style.width = "2px";
          else child.style.height = "2px";
        }
      }}
    >
      <div
        style={{
          position: "absolute",
          ...(isVertical
            ? { top: 0, bottom: 0, left: "50%", transform: "translateX(-50%)", width: 2 }
            : { left: 0, right: 0, top: "50%", transform: "translateY(-50%)", height: 2 }),
          borderRadius: 2,
          background: dragging ? "var(--accent)" : "var(--border-secondary)",
          transition: dragging ? "none" : "background 0.15s, width 0.15s",
          ...(dragging ? { width: isVertical ? 3 : undefined, height: isVertical ? undefined : 3 } : {}),
        }}
      />
    </div>
  );
};
