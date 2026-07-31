"use client";

import React, { useState } from "react";
import { BookOpen, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { DocLink } from "@/lib/wizard/wizardStepsConfig";

interface DocLinksProps {
  links: DocLink[];
}

export function DocLinks({ links }: DocLinksProps) {
  if (!links || links.length === 0) return null;

  const [isOpen, setIsOpen] = useState(links.length > 1);

  return (
    <div style={styles.container}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.toggleButton}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Hide documentation links" : "Show documentation links"}
      >
        <BookOpen size={16} style={styles.bookIcon} />
        <span style={styles.toggleText}>
          Documentation {links.length === 1 ? "" : `(${links.length})`}
        </span>
        {links.length > 1 && (
          <span style={styles.chevron}>
            {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={styles.dropdown}>
          {links.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.link}
            >
              <span style={styles.linkLabel}>{link.label}</span>
              <ExternalLink size={12} style={styles.externalIcon} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    marginTop: "16px",
    marginBottom: "8px",
  },
  toggleButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 500,
    color: "var(--text-secondary)",
    transition: "all 0.15s ease",
    width: "fit-content",
  },
  bookIcon: {
    color: "var(--brand)",
    flexShrink: 0,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: 500,
    color: "var(--text-secondary)",
  },
  chevron: {
    marginLeft: "4px",
    color: "var(--text-muted)",
    transition: "transform 0.15s ease",
  },
  dropdown: {
    marginTop: "8px",
    padding: "8px",
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-md)",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    animation: "slideDown 0.15s ease",
  },
  link: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: "6px 8px",
    background: "var(--bg-primary)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-sm)",
    textDecoration: "none",
    color: "var(--text-primary)",
    fontSize: 12,
    fontWeight: 500,
    transition: "all 0.15s ease",
  },
  linkLabel: {
    flex: 1,
    textAlign: "left",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  externalIcon: {
    color: "var(--text-muted)",
    flexShrink: 0,
  },
};