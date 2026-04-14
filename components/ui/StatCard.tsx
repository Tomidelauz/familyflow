"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { formatCurrency, cn } from "@/lib/utils";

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
    const controls = animate(motionValue, value, { duration: 1.2, ease: "easeOut" });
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

  return <span ref={ref}>{isCurrency ? formatCurrency(0) : "0"}</span>;
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "99, 102, 241";
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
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
  const rgb = hexToRgb(color);

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.99 }}
      className={cn("stat-card", onClick && "cursor-pointer", className)}
      onClick={onClick}
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderTop: `2px solid rgba(${rgb}, 0.45)`,
        borderRadius: 14,
        padding: "16px",
        position: "relative",
        // NO overflow:hidden aquí — lo quitamos para que el texto respire
      }}
    >
      {/* Glow sutil de fondo */}
      <div
        style={{
          position: "absolute",
          top: -30,
          right: -30,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: `rgba(${rgb}, 0.07)`,
          filter: "blur(28px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Contenido sobre el glow */}
      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Fila superior: título + ícono */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 12,
          }}
        >
          {/* Título y badge */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.7px",
                lineHeight: 1.4,
                // Permitimos wrap para que no se corte
                whiteSpace: "normal",
                wordBreak: "break-word",
              }}
            >
              {title}
            </p>
            {badge && (
              <span
                style={{
                  display: "inline-block",
                  marginTop: 4,
                  padding: "1px 7px",
                  borderRadius: 100,
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  background: badgeColor ? `${badgeColor}20` : `rgba(${rgb}, 0.15)`,
                  color: badgeColor ?? color,
                }}
              >
                {badge}
              </span>
            )}
          </div>

          {/* Ícono — tamaño fijo, no encoge */}
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: `rgba(${rgb}, 0.12)`,
              border: `1px solid rgba(${rgb}, 0.2)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
        </div>

        {/* Valor */}
        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: "#f1f5f9",
            letterSpacing: "-0.5px",
            lineHeight: 1.1,
            marginBottom: 6,
          }}
        >
          <AnimatedNumber value={value} isCurrency={isCurrency} />
        </div>

        {/* Subtítulo + tendencia */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {subtitle && (
            <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.4 }}>{subtitle}</p>
          )}
          {trend && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: isPositiveTrend ? "#34d399" : "#fb7185",
                background: isPositiveTrend ? "rgba(52,211,153,0.1)" : "rgba(251,113,133,0.1)",
                padding: "2px 6px",
                borderRadius: 5,
                whiteSpace: "nowrap",
              }}
            >
              {isPositiveTrend ? "↑" : "↓"} {Math.abs(trend.value).toFixed(1)}%
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
