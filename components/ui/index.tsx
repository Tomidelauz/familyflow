"use client";

import React from "react";
import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  color = "#6366f1",
  height = 6,
  showLabel = false,
  label,
  animated = true,
}: ProgressBarProps) {
  const pct = Math.min(100, (value / max) * 100);
  const isOver = pct >= 90;
  const finalColor = isOver ? "#f43f5e" : pct >= 70 ? "#f59e0b" : color;

  return (
    <div>
      {(showLabel || label) && (
        <div className="flex justify-between mb-1">
          {label && <span style={{ fontSize: 12, color: "#64748b" }}>{label}</span>}
          {showLabel && (
            <span style={{ fontSize: 12, fontWeight: 600, color: finalColor }}>
              {pct.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div
        style={{
          height,
          borderRadius: height,
          background: "rgba(255,255,255,0.06)",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: animated ? 1 : 0, ease: "easeOut" }}
          style={{
            height: "100%",
            background: isOver
              ? `linear-gradient(90deg, #dc2626, #f43f5e)`
              : `linear-gradient(90deg, ${color}, ${color}cc)`,
            borderRadius: height,
            boxShadow: `0 0 8px ${finalColor}60`,
          }}
        />
      </div>
    </div>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: "filled" | "outline";
}

export function Badge({ children, color = "#6366f1", variant = "filled" }: BadgeProps) {
  return (
    <span
      className="badge"
      style={{
        background: variant === "filled" ? `${color}20` : "transparent",
        color,
        border: variant === "outline" ? `1px solid ${color}40` : "none",
      }}
    >
      {children}
    </span>
  );
}

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon = "📭", title, description, action }: EmptyStateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 40, marginBottom: 14, opacity: 0.45, lineHeight: 1 }}>{icon}</div>
      <p
        style={{
          fontSize: 15,
          fontWeight: 600,
          color: "#475569",
          marginBottom: 6,
          letterSpacing: "-0.1px",
        }}
      >
        {title}
      </p>
      {description && (
        <p
          style={{
            fontSize: 13,
            color: "#334155",
            maxWidth: 260,
            lineHeight: 1.5,
          }}
        >
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  noPadding?: boolean;
}

export function Card({ children, className, style, title, subtitle, action, noPadding }: CardProps) {
  return (
    <div
      className={`glass-card ${className ?? ""}`}
      style={{
        // Sin overflow:hidden para que los textos no se recorten
        ...style,
      }}
    >
      {(title || action) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            gap: 12,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            {title && (
              <h3
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#f1f5f9",
                  letterSpacing: "-0.1px",
                  lineHeight: 1.3,
                }}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                style={{
                  fontSize: 12,
                  color: "#475569",
                  marginTop: 3,
                  fontWeight: 400,
                  lineHeight: 1.4,
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {action && <div style={{ flexShrink: 0 }}>{action}</div>}
        </div>
      )}
      <div style={noPadding ? undefined : { padding: 20 }}>{children}</div>
    </div>
  );
}
