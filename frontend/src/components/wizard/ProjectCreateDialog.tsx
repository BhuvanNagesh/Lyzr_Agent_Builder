"use client";

import React, { useState, useEffect } from "react";
import { X, Sparkles, Users, Target, Loader2 } from "lucide-react";
import { createProject } from "@/lib/wizard/projectStore";
import { AgentProject } from "@/lib/wizard/types";

interface ProjectCreateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (project: AgentProject) => void;
}

export function ProjectCreateDialog({ isOpen, onClose, onProjectCreated }: ProjectCreateDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetUsers, setTargetUsers] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
      setTargetUsers("");
      setErrors({});
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Project name is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!targetUsers.trim()) newErrors.targetUsers = "Target users is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const project = createProject(name.trim(), description.trim(), targetUsers.trim());
      console.log('[ProjectCreateDialog] Project created:', project);
      console.log('[ProjectCreateDialog] Calling onProjectCreated...');
      onProjectCreated(project);
      console.log('[ProjectCreateDialog] onProjectCreated returned, calling onClose...');
      onClose();
    } catch (error) {
      setErrors({ form: "Failed to create project. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl shadow-xl p-6" style={{ animation: "slideUp 0.2s ease-out" }}>
        <div className="flex items-center justify-between mb-6">
          <h2 id="dialog-title" className="flex items-center gap-2 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
            <Sparkles size={20} style={{ color: "var(--brand)" }} />
            New Agent Project
          </h2>
          <button onClick={onClose} className="btn-ghost btn-icon-sm p-1" style={{ color: "var(--text-muted)" }} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
              Project Name <span className="text-error">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Customer Support Bot"
              className="w-full px-3 py-2 bg-[var(--bg-input)] border rounded-lg text-sm transition-colors"
              style={{
                borderColor: errors.name ? "var(--error-border)" : "var(--border-default)",
                color: "var(--text-primary)",
              }}
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={errors.name ? "name-error" : undefined}
              disabled={isSubmitting}
              autoFocus
            />
            {errors.name && <p id="name-error" className="mt-1 text-sm text-error" role="alert">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
              Description <span className="text-error">*</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this agent do? What problem does it solve?"
              rows={3}
              className="w-full px-3 py-2 bg-[var(--bg-input)] border rounded-lg text-sm transition-colors resize-none"
              style={{
                borderColor: errors.description ? "var(--error-border)" : "var(--border-default)",
                color: "var(--text-primary)",
              }}
              aria-invalid={errors.description ? "true" : "false"}
              aria-describedby={errors.description ? "description-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.description && <p id="description-error" className="mt-1 text-sm text-error" role="alert">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="targetUsers" className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-primary)" }}>
              Target Users <span className="text-error">*</span>
            </label>
            <input
              id="targetUsers"
              type="text"
              value={targetUsers}
              onChange={(e) => setTargetUsers(e.target.value)}
              placeholder="e.g., Customer support team, end users"
              className="w-full px-3 py-2 bg-[var(--bg-input)] border rounded-lg text-sm transition-colors"
              style={{
                borderColor: errors.targetUsers ? "var(--error-border)" : "var(--border-default)",
                color: "var(--text-primary)",
              }}
              aria-invalid={errors.targetUsers ? "true" : "false"}
              aria-describedby={errors.targetUsers ? "target-users-error" : undefined}
              disabled={isSubmitting}
            />
            {errors.targetUsers && <p id="target-users-error" className="mt-1 text-sm text-error" role="alert">{errors.targetUsers}</p>}
          </div>

          {errors.form && <p className="text-sm text-error" role="alert">{errors.form}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-secondary text-sm px-4 py-2">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary text-sm px-4 py-2 gap-2">
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Create Project
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            After creating, you'll be guided through 9 steps to configure your agent. Advanced steps (12 more) are optional.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}