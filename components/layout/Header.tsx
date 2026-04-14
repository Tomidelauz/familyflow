"use client";

import React from "react";
import { motion } from "framer-motion";
import { Bell, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useFamilyStore } from "@/store/familyStore";
import { formatMonthKey, getCurrentMonthKey } from "@/lib/utils";
import { format, addMonths, subMonths, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const { activeMonth, setActiveMonth, expenses, budgets } = useFamilyStore();

  const currentMonthKey = getCurrentMonthKey();
  const isCurrentMonth = activeMonth === currentMonthKey;

  const goToPrevMonth = () => {
    const [y, m] = activeMonth.split("-").map(Number);
    const prev = subMonths(new Date(y, m - 1, 1), 1);
    setActiveMonth(format(prev, "yyyy-MM"));
  };

  const goToNextMonth = () => {
    const [y, m] = activeMonth.split("-").map(Number);
    const next = addMonths(new Date(y, m - 1, 1), 1);
    setActiveMonth(format(next, "yyyy-MM"));
  };

  const monthExpenses = expenses.filter((e) => e.date.startsWith(activeMonth));
  const unpaidCount = monthExpenses.filter((e) => !e.paid).length;

  return (
    <header
      className="sticky top-0 z-30 px-6 py-4 flex items-center justify-between gap-4"
      style={{
        background: "rgba(8, 12, 20, 0.8)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#f1f5f9",
            letterSpacing: "-0.3px",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontSize: 12,
              color: "#475569",
              marginTop: 3,
              fontWeight: 400,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Month navigator */}
      <div
        className="flex items-center gap-2 rounded-xl px-3 py-2"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <button
          onClick={goToPrevMonth}
          className="p-1 rounded-lg transition-all"
          style={{ color: "#94a3b8", cursor: "pointer" }}
        >
          <ChevronLeft size={16} />
        </button>

        <motion.div
          key={activeMonth}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 min-w-[140px] justify-center"
        >
          <Calendar size={14} style={{ color: "#6366f1" }} />
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: isCurrentMonth ? "#a5b4fc" : "#94a3b8",
              textTransform: "capitalize",
            }}
          >
            {formatMonthKey(activeMonth)}
          </span>
          {isCurrentMonth && (
            <span
              className="badge"
              style={{
                background: "rgba(99,102,241,0.15)",
                color: "#818cf8",
                fontSize: 9,
                padding: "1px 6px",
              }}
            >
              Actual
            </span>
          )}
        </motion.div>

        <button
          onClick={goToNextMonth}
          className="p-1 rounded-lg transition-all"
          style={{ color: "#94a3b8", cursor: "pointer" }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Notifications */}
      <div className="flex items-center gap-3">
        {unpaidCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="relative"
          >
            <button
              className="flex items-center gap-2 rounded-xl px-3 py-2 transition-all"
              style={{
                background: "rgba(244,63,94,0.1)",
                border: "1px solid rgba(244,63,94,0.2)",
                color: "#fb7185",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <Bell size={14} />
              <span>{unpaidCount} sin pagar</span>
            </button>
          </motion.div>
        )}

        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-lg"
          style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            boxShadow: "0 0 15px rgba(99,102,241,0.3)",
          }}
          title="Administrador"
        >
          👮
        </div>
      </div>
    </header>
  );
}
