"use client";

import React from "react";
import { motion, AnimatePresence, HTMLMotionProps } from "framer-motion";
import { Check, ChevronRight, Loader2, Sparkles } from "lucide-react";

interface StepTransitionProps {
  children: React.ReactNode;
  isActive: boolean;
  direction?: "forward" | "backward";
}

export function StepTransition({ children, isActive, direction = "forward" }: StepTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      {isActive && (
        <motion.div
          initial={{
            opacity: 0,
            x: direction === "forward" ? 30 : -30,
            scale: 0.96,
            filter: "blur(4px)",
          }}
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
            filter: "blur(0)",
          }}
          exit={{
            opacity: 0,
            x: direction === "forward" ? -30 : 30,
            scale: 0.96,
            filter: "blur(4px)",
          }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 25,
            duration: 0.4,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function ProgressRing({ progress, size = 48, strokeWidth = 4, className = "" }: ProgressRingProps) {
  const circumference = 2 * Math.PI * ((size - strokeWidth) / 2);
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={(size - strokeWidth) / 2}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={(size - strokeWidth) / 2}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 200, damping: 20, duration: 0.8 }}
          style={{ filter: "drop-shadow(0 0 4px var(--brand))" }}
        />
      </svg>
    </div>
  );
}

interface StepProgressProps {
  currentStep: number;
  totalSteps: number;
  size?: number;
}

export function StepProgress({ currentStep, totalSteps, size = 48 }: StepProgressProps) {
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <ProgressRing progress={Math.min(100, progress)} size={48} strokeWidth={4} />
      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}
      >
        Step {Math.min(currentStep, totalSteps)} of {totalSteps}
      </motion.span>
    </div>
  );
}

interface ConceptCardProps {
  number: number;
  title: string;
  description: string;
  delay?: number;
}

export function ConceptCard({ number, title, description, delay = 0 }: ConceptCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + delay * 0.08, type: "spring", stiffness: 100, damping: 15 }}
      style={styles.conceptItem}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.15 + delay * 0.08, type: "spring", stiffness: 300, damping: 20 }}
        style={styles.conceptNumber}
      >
        {number}
      </motion.div>
      <div style={styles.conceptContent}>
        <div style={styles.conceptTitle}>{title}</div>
        <div style={styles.conceptDescription}>{description}</div>
      </div>
    </motion.div>
  );
}

const styles: Record<string, React.CSSProperties> = {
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

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info" | "warning";
  onClose: () => void;
}

export function Toast({ message, type = "info", onClose }: ToastProps) {
  const icons = {
    success: <Check size={16} style={{ color: "#10b981" }} />,
    error: <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
    warning: <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    info: <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  };

  const colors = {
    success: "var(--success-bg)",
    error: "rgba(239, 68, 68, 0.1)",
    warning: "rgba(245, 158, 11, 0.1)",
    info: "var(--accent-light)",
  };

  const borderColors = {
    success: "#6ee7b7",
    error: "#fecdd3",
    warning: "#fed7aa",
    info: "#c7d2fe",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        background: colors[type as keyof typeof colors],
        border: `1px solid ${borderColors[type as keyof typeof borderColors]}`,
        borderRadius: "var(--radius-md)",
        boxShadow: "var(--shadow-lg)",
        minWidth: 300,
        maxWidth: 420,
      }}
    >
      <span style={{ flexShrink: 0 }}>{icons[type]}</span>
      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>{message}</span>
      <button
        onClick={onClose}
        style={{
          background: "transparent",
          border: "none",
          color: "var(--text-muted)",
          cursor: "pointer",
          padding: 4,
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </motion.div>
  );
}

interface ToastContainerProps {
  toasts: Array<{ id: number; message: string; type: "success" | "error" | "info" | "warning" }>;
  onRemove: (id: number) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <AnimatePresence>
      {toasts.map((toast) => (
        <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => onRemove(toast.id)} />
      ))}
    </AnimatePresence>
  );
}

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
}

export function LoadingSpinner({ size = 32, message }: LoadingSpinnerProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 24 }}>
      <motion.svg
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: "drop-shadow(0 0 4px var(--brand))" }}
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="var(--border-subtle)"
          strokeWidth="3"
          fill="none"
        />
        <motion.circle
          cx="12"
          cy="12"
          r="10"
          stroke="var(--brand)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 9}
          strokeDashoffset={2 * Math.PI * 9 * 0.25}
          animate={{ strokeDashoffset: [0, 2 * Math.PI * 9 * 0.75] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.svg>
      {message && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  );
}

interface ConfettiProps {
  count?: number;
  colors?: string[];
}

export function Confetti({ count = 50, colors = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"] }: ConfettiProps) {
  const pieces = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * 100,
    size: 6 + Math.random() * 8,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 720,
    fallSpeed: 100 + Math.random() * 200,
    sway: (Math.random() - 0.5) * 100,
    delay: Math.random() * 0.3,
  }));

  return (
    <>
      {pieces.map((piece, i) => (
        <motion.div
          key={i}
          initial={{
            x: piece.x,
            y: piece.y,
            rotate: piece.rotation,
            opacity: 0,
            scale: 0.5,
          }}
          animate={{
            y: window.innerHeight + 100,
            x: piece.x + piece.sway,
            rotate: piece.rotation + piece.rotationSpeed,
            opacity: [1, 1, 0],
            scale: [0.5, 1, 0.8],
          }}
          transition={{
            delay: piece.delay,
            duration: 2.5 + Math.random() * 1.5,
            ease: "linear",
            repeat: Infinity,
          }}
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: piece.size,
            height: piece.size,
            background: piece.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "4px",
            pointerEvents: "none",
            zIndex: 9999,
            transformOrigin: "center",
          }}
        />
      ))}
    </>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        textAlign: "center",
        background: "var(--bg-surface)",
        border: "2px dashed var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        minHeight: 160,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "var(--accent-light)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
          color: "var(--brand)",
        }}
      >
        {icon || <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>}
      </div>
      <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 600, color: "var(--text-primary)" }}>{title}</h3>
      <p style={{ margin: "0 0 20px", fontSize: 14, color: "var(--text-muted)", maxWidth: 300 }}>{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          style={{
            padding: "10px 24px",
            background: "var(--brand)",
            color: "white",
            border: "none",
            borderRadius: "var(--radius-md)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-1px)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
        >
          {action.label}
        </button>
      )}
  </motion.div>
  );
}

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref" | "children" | "style"> {
  children?: React.ReactNode;
  style?: React.CSSProperties;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading,
  leftIcon,
  rightIcon,
  disabled,
  style = {},
  className = "",
  onMouseEnter,
  onMouseLeave,
  ...props
}: ButtonProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isPressed, setIsPressed] = React.useState(false);

  const baseStyles: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontWeight: 600,
    borderRadius: "var(--radius-md)",
    border: "none",
    cursor: disabled || loading ? "not-allowed" : "pointer",
    transition: "all 0.15s ease",
    opacity: disabled || loading ? 0.6 : 1,
    ...style,
  };

  const sizeStyles = {
    sm: { padding: "6px 12px", fontSize: 12, minHeight: 32 },
    md: { padding: "10px 20px", fontSize: 13, minHeight: 40 },
    lg: { padding: "14px 28px", fontSize: 14, minHeight: 48 },
  };

  const variantStyles = {
    primary: {
      background: "var(--brand)",
      color: "white",
      boxShadow: "var(--shadow-sm)",
    },
    secondary: {
      background: "var(--bg-surface)",
      color: "var(--text-primary)",
      border: "1.5px solid var(--border-default)",
      boxShadow: "var(--shadow-sm)",
    },
    ghost: {
      background: "transparent",
      color: "var(--text-secondary)",
    },
    danger: {
      background: "var(--error-bg)",
      color: "var(--error-text)",
      border: "1px solid var(--error-border)",
    },
  };

  const hoverStyles = {
    primary: { background: "var(--brand-hover)", transform: isPressed ? "scale(0.98)" : "translateY(-1px)", boxShadow: "var(--shadow-md)" },
    secondary: { background: "var(--bg-tertiary)", transform: isPressed ? "scale(0.98)" : "translateY(-1px)", boxShadow: "var(--shadow-md)" },
    ghost: { background: "var(--bg-tertiary)" },
    danger: { background: "var(--error-hover)", transform: isPressed ? "scale(0.98)" : "translateY(-1px)", boxShadow: "var(--shadow-md)" },
  };

  return (
    <motion.button
      {...props}
      disabled={disabled || loading}
      style={{
        ...baseStyles,
        ...sizeStyles[size],
        ...variantStyles[variant],
        ...(isHovered && !disabled && !loading ? hoverStyles[variant] : {}),
      } as any}
      onMouseEnter={(e) => { setIsHovered(true); onMouseEnter?.(e as any); }}
      onMouseLeave={(e) => { setIsHovered(false); setIsPressed(false); onMouseLeave?.(e as any); }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      whileTap={{ scale: 0.98 }}
      className={className}
    >
      {loading && (
        <motion.svg
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          width={16}
          height={16}
          viewBox="0 0 24 24"
          fill="none"
          style={{ marginRight: rightIcon ? 4 : 0 }}
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" opacity={0.3} />
<motion.circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 9}
            strokeDashoffset={2 * Math.PI * 9 * 0.25}
            animate={{ strokeDashoffset: [0, 2 * Math.PI * 9 * 0.75] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.svg>
      )}
      {leftIcon && !loading && <span style={{ display: "flex" }}>{leftIcon}</span>}
      <span style={{ whiteSpace: "nowrap" }}>{children}</span>
      {rightIcon && !loading && <span style={{ display: "flex" }}>{rightIcon}</span>}
    </motion.button>
  );
}

export function StepIndicator({ current, total, className = "" }: { current: number; total: number; className?: string }) {
  return (
    <div className={className} style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <ProgressRing progress={(current / total) * 100} size={36} strokeWidth={3} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <motion.span
          key={1}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}
        >
          Step {1} of {total}
        </motion.span>
        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {Math.round((1 / total) * 100)}% complete
        </span>
      </div>
    </div>
  );
}

export function SlideTransition({ children, isActive, direction = "forward" }: { children: React.ReactNode; isActive: boolean; direction?: "forward" | "backward" }) {
  return (
    <AnimatePresence mode="wait">
      {isActive && (
        <motion.div
          initial={{ opacity: 0, x: direction === "forward" ? 40 : -40, filter: "blur(8px)", scale: 0.95 }}
          animate={{ opacity: 1, x: 0, filter: "blur(0)", scale: 1 }}
          exit={{ opacity: 0, x: direction === "forward" ? -40 : 40, filter: "blur(8px)", scale: 0.95 }}
          transition={{ type: "spring", stiffness: 280, damping: 28, duration: 0.45 }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function FadeIn({ children, delay = 0, duration = 0.3, y = 10 }: { children: React.ReactNode; delay?: number; duration?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({ children, stagger = 0.08, delay = 0 }: { children: React.ReactNode; stagger?: number; delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15, delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({ children, scale = 1.02, y = -4 }: { children: React.ReactNode; scale?: number; y?: number }) {
  return (
    <motion.div
      whileHover={{ scale, y, transition: { type: "spring", stiffness: 300, damping: 20 } }}
      whileTap={{ scale: 0.98 }}
      style={{ cursor: "pointer" }}
    >
      {children}
    </motion.div>
  );
}

export function FocusRing({ children }: { children: React.ReactElement }) {
  const [isFocused, setIsFocused] = React.useState(false);
  return (
    <motion.div
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      animate={isFocused ? {
        boxShadow: "0 0 0 3px var(--brand), 0 0 0 6px var(--accent-light)",
      } : {
        boxShadow: "none"
      }}
      transition={{ duration: 0.15 }}
    >
      {children}
    </motion.div>
  );
}

export function PulseRing({ color = "var(--brand)", size = 40 }: { color?: string; size?: number }) {
  return (
    <motion.div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
      animate={{
        scale: [0.5, 1.5, 2],
        opacity: [0.6, 0.3, 0],
      }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
    />
  );
}

export function FloatingAction({ children, position = "bottom-right" }: { children: React.ReactNode; position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" }) {
  const positions = {
    "bottom-right": { bottom: 24, right: 24 },
    "bottom-left": { bottom: 24, left: 24 },
    "top-right": { top: 24, right: 24 },
    "top-left": { top: 24, left: 24 },
  };

  return (
    <motion.div
      style={{ position: "fixed", ...positions[position], zIndex: 100 }}
      initial={{ scale: 0, opacity: 0, rotate: -90 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.5 }}
      whileHover={{ scale: 1.1, boxShadow: "var(--shadow-xl)" }}
      whileTap={{ scale: 0.9 }}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={Math.random()}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ type: "tween", duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function MorphingBackground({ className = "" }: { className?: string }) {
  return (
    <div className={className} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            width: 200 + Math.random() * 300,
            height: 200 + Math.random() * 300,
            borderRadius: "50%",
            background: `linear-gradient(135deg, var(--brand) 0%, var(--brand-hover) 100%)`,
            opacity: 0.03 + Math.random() * 0.05,
            filter: "blur(60px)",
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            transform: "translate(-50%, -50%)",
          }}
          animate={{
            x: [-100, 100, -100],
            y: [-50, 50, -50],
            scale: [1, 1.2, 1],
            borderRadius: ["50%", "30% 70% 70% 30% / 30% 30% 70% 70%", "50%"],
          }}
          transition={{
            duration: 15 + Math.random() * 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 5,
          }}
        />
      ))}
    </div>
  );
}

export function GradientText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={className}
      style={{
        background: "linear-gradient(135deg, var(--brand) 0%, var(--brand-hover) 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        display: "inline-block",
      }}
    >
      {children}
    </span>
  );
}

export function ShimmerText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={className}
      style={{
        background: "linear-gradient(90deg, var(--text-muted) 25%, var(--text-primary) 50%, var(--text-muted) 75%)",
        backgroundSize: "200% 100%",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        display: "inline-block",
        animation: "shimmer 2s infinite linear",
      }}
    >
      {children}
    </span>
  );
}

export function RippleEffect({ children }: { children: React.ReactElement }) {
  const [ripples, setRipples] = React.useState<Array<{ x: number; y: number; id: number }>>([]);
  const idRef = React.useRef(0);

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = idRef.current++;
    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);
  };

  return (
    <div onClick={handleClick} style={{ position: "relative", overflow: "hidden" }}>
      {children}
      {ripples.map((ripple) => (
        <motion.div
          key={ripple.id}
          style={{
            position: "absolute",
            left: ripple.x,
            top: ripple.y,
            width: 0,
            height: 0,
            borderRadius: "50%",
            background: "var(--brand)",
            opacity: 0.3,
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
          initial={{ width: 0, height: 0, opacity: 0.3 }}
          animate={{ width: 300, height: 300, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

export function Tooltip({ content, children, position = "top" }: { content: string; children: React.ReactElement; position?: "top" | "bottom" | "left" | "right" }) {
  const [isVisible, setIsVisible] = React.useState(false);

  const positions = {
    top: { y: -8, x: 0, rotate: 0 },
    bottom: { y: 8, x: 0, rotate: 180 },
    left: { y: 0, x: -8, rotate: -90 },
    right: { y: 0, x: 8, rotate: 90 },
  };

  return (
    <div style={{ position: "relative", display: "inline-flex" }} onMouseEnter={() => setIsVisible(true)} onMouseLeave={() => setIsVisible(false)}>
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: positions[position].y, x: positions[position].x, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: positions[position].y, x: positions[position].x, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            style={{
              position: "absolute",
              bottom: position === "top" ? "100%" : undefined,
              top: position === "bottom" ? "100%" : undefined,
              left: position === "left" ? "100%" : position === "right" ? undefined : "50%",
              right: position === "right" ? "100%" : undefined,
              transform: position === "top" || position === "bottom" ? "translateX(-50%)" : "translateY(-50%)",
              padding: "6px 10px",
              background: "var(--bg-tertiary)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-sm)",
              fontSize: 11,
              fontWeight: 500,
              color: "var(--text-primary)",
              whiteSpace: "nowrap",
              zIndex: 100,
              boxShadow: "var(--shadow-md)",
            }}
          >
            {content}
            <motion.div
              style={{
                position: "absolute",
                width: 0,
                height: 0,
                borderTop: position === "top" ? "6px solid var(--bg-tertiary)" : "6px solid transparent",
                borderBottom: position === "bottom" ? "6px solid var(--bg-tertiary)" : "6px solid transparent",
                borderLeft: position === "left" ? "6px solid var(--bg-tertiary)" : "6px solid transparent",
                borderRight: position === "right" ? "6px solid var(--bg-tertiary)" : "6px solid transparent",
                bottom: position === "top" ? "-6px" : undefined,
                top: position === "bottom" ? "-6px" : undefined,
                left: position === "left" ? "-6px" : position === "right" ? undefined : "50%",
                right: position === "right" ? "-6px" : undefined,
                transform: position === "top" || position === "bottom" ? "translateX(-50%)" : "translateY(-50%)",
                filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
              }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}