"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, animate } from "framer-motion";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  subtitle?: string;
  icon: string | React.ReactNode;
  color?: string;
  trend?: { value: number; label: string };
  isCurrency?: boolean;
  className?: string;
  onClick?: () => void;
  badge?: string;
  badgeColor?: string;
}

function AnimatedNumber({ value, isCurrency }: { value: number; isCurrency?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: 1.2,
      ease: "easeOut",
    });
    return controls.stop;
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = motionValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = isCurrency
          ? formatCurrency(Math.round(latest))
          : Math.round(latest).toLocaleString("es-AR");
      }
    });
    return unsubscribe;
  }, [motionValue, isCurrency]);

  return (
    <span ref={ref}>
      {isCurrency ? formatCurrency(0) : "0"}
    </span>
  );
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = "#6366f1",
  trend,
  isCurrency = true,
  className,
  onClick,
  badge,
  badgeColor,
}: StatCardProps) {
  const isPositiveTrend = trend && trend.value >= 0;

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={cn("glass-card stat-card p-5", onClick && "cursor-pointer", className)}
      onClick={onClick}
      style={{
        background: "rgba(255,255,255,0.025)",
        borderTop: `1px solid rgba(${hexToRgb(color)}, 0.2)`,
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Background glow */}
      <div
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: `rgba(${hexToRgb(color)}, 0.06)`,
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.8px" }}>
            {title}
          </span>
          {badge && (
            <span
              className="badge"
              style={{
                background: badgeColor ? `${badgeColor}20` : `rgba(${hexToRgb(color)}, 0.15)`,
                color: badgeColor ?? color,
                fontSize: 9,
                padding: "1px 6px",
              }}
            >
              {badge}
            </span>
          )}
        </div>
        <div
          className="flex items-center justify-center rounded-xl text-lg"
          style={{
            width: 40,
            height: 40,
            background: `rgba(${hexToRgb(color)}, 0.12)`,
            border: `1px solid rgba(${hexToRgb(color)}, 0.2)`,
            flexShrink: 0,
          }}
        >
          {typeof icon === "string" ? icon : icon}
        </div>
      </div>

      {/* Value */}
      <div style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.5px", lineHeight: 1.1 }}>
        <AnimatedNumber value={value} isCurrency={isCurrency} />
      </div>

      {/* Subtitle / Trend */}
      <div className="flex items-center gap-2 mt-2">
        {subtitle && (
          <p style={{ fontSize: 12, color: "#475569" }}>{subtitle}</p>
        )}
        {trend && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: isPositiveTrend ? "#34d399" : "#fb7185",
              background: isPositiveTrend ? "rgba(52,211,153,0.1)" : "rgba(251,113,133,0.1)",
              padding: "2px 6px",
              borderRadius: 4,
            }}
          >
            {isPositiveTrend ? "↑" : "↓"} {Math.abs(trend.value).toFixed(1)}% {trend.label}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "99, 102, 241";
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}
