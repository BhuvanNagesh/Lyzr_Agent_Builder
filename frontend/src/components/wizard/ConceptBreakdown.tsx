"use client";

import React from "react";

interface ConceptPoint {
  number: number;
  title: string;
  description: string;
}

interface ConceptBreakdownProps {
  concepts: ConceptPoint[];
}

export const ConceptBreakdown: React.FC<ConceptBreakdownProps> = ({ concepts }) => {
  return (
    <div style={styles.conceptsSection}>
      <h4 style={styles.conceptsTitle}>Key Concepts & Parameters</h4>
      <div style={styles.conceptsList}>
        {concepts.map((concept) => (
          <div key={concept.number} style={styles.conceptItem}>
            <div style={styles.conceptNumber}>{concept.number}</div>
            <div style={styles.conceptContent}>
              <div style={styles.conceptTitle}>{concept.title}</div>
              <div style={styles.conceptDescription}>{concept.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  conceptsSection: {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--radius-md)",
    padding: "12px",
    marginBottom: "6px",
  },
  conceptsTitle: {
    margin: "0 0 8px 0",
    fontSize: 13,
    fontWeight: 600,
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  conceptsList: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  conceptItem: {
    display: "flex",
    gap: 8,
    padding: "6px 0",
    borderBottom: "1px solid var(--border-subtle)",
  },
  conceptNumber: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    background: "var(--accent-light)",
    color: "var(--brand)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    fontWeight: 700,
    flexShrink: 0,
    marginTop: 2,
  },
  conceptContent: {
    flex: 1,
    minWidth: 0,
  },
  conceptTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--text-primary)",
    marginBottom: 2,
  },
  conceptDescription: {
    fontSize: 11,
    color: "var(--text-muted)",
    lineHeight: 1.4,
  },
};