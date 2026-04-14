"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, CheckCircle, Circle, ChevronUp, ChevronDown, Search, Filter, Download } from "lucide-react";
import { useFamilyStore } from "@/store/familyStore";
import { formatCurrency, getCategoryById } from "@/lib/utils";
import { getCategories, EXPENSE_TYPE_COLORS, EXPENSE_TYPE_LABELS } from "@/lib/constants";
import type { Expense } from "@/types";

interface ExpenseTableProps {
  monthKey: string;
  onEdit: (id: string) => void;
}

type SortKey = "date" | "amount" | "category";
type SortDir = "asc" | "desc";

export default function ExpenseTable({ monthKey, onEdit }: ExpenseTableProps) {
  const { expenses, deleteExpense, toggleExpensePaid, members, settings } = useFamilyStore();
  const categories = getCategories(settings.accountType);
  const locations = settings.locations;
  const isBusiness = settings.accountType === "empresa";
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [search, setSearch] = useState("");
  const [filterHousehold, setFilterHousehold] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterMember, setFilterMember] = useState("all");

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(monthKey)),
    [expenses, monthKey]
  );

  const filtered = useMemo(() => {
    let list = monthExpenses;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) => e.description.toLowerCase().includes(q) || e.notes?.toLowerCase().includes(q)
      );
    }
    if (filterHousehold !== "all") list = list.filter((e) => e.household === filterHousehold);
    if (filterType !== "all") list = list.filter((e) => e.type === filterType);
    if (filterCategory !== "all") list = list.filter((e) => e.categoryId === filterCategory);
    if (filterMember !== "all") list = list.filter((e) => e.memberId === filterMember);
    return [...list].sort((a, b) => {
      let comp = 0;
      if (sortKey === "date") comp = a.date.localeCompare(b.date);
      if (sortKey === "amount") comp = a.amount - b.amount;
      if (sortKey === "category") comp = a.categoryId.localeCompare(b.categoryId);
      return sortDir === "asc" ? comp : -comp;
    });
  }, [monthExpenses, search, filterHousehold, filterType, filterCategory, filterMember, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />
    ) : null;

  const uniqueCategories = [...new Set(monthExpenses.map((e) => e.categoryId))];

  const handleExportCSV = () => {
    const rows = [
      ["Fecha", "Descripción", "Categoría", "Monto", "Hogar", "Persona", "Tipo", "Pagado"].join(","),
      ...filtered.map((e) => [
        e.date,
        `"${e.description}"`,
        getCategoryById(e.categoryId, categories).name,
        e.amount,
        locations.find(l => l.id === e.household)?.name ?? e.household,
        members.find((m) => m.id === e.memberId)?.name ?? e.memberId,
        EXPENSE_TYPE_LABELS[e.type],
        e.paid ? "Sí" : "No",
      ].join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gastos-${monthKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Filters bar */}
      <div
        className="flex flex-wrap gap-3 p-4 rounded-xl mb-4"
        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Search */}
        <div style={{ position: "relative", flex: "1 1 200px" }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
          <input
            className="ff-input"
            style={{ paddingLeft: 36 }}
            placeholder="Buscar gasto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="ff-input ff-select" style={{ flex: "0 1 150px" }} value={filterHousehold} onChange={(e) => setFilterHousehold(e.target.value)}>
          <option value="all">{isBusiness ? "Todas las sedes" : "Todos los lugares"}</option>
          {locations.map(loc => (
            <option key={loc.id} value={loc.id}>{loc.icon} {loc.name}</option>
          ))}
        </select>

        <select className="ff-input ff-select" style={{ flex: "0 1 150px" }} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">Todos los tipos</option>
          <option value="fixed">Fijos</option>
          <option value="variable">Variables</option>
          <option value="extraordinary">Extraordinarios</option>
        </select>

        <select className="ff-input ff-select" style={{ flex: "0 1 160px" }} value={filterMember} onChange={(e) => setFilterMember(e.target.value)}>
          <option value="all">{isBusiness ? "Todo el personal" : "Toda la familia"}</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>
          ))}
        </select>

        <button onClick={handleExportCSV} className="btn-secondary" style={{ flexShrink: 0 }}>
          <Download size={14} />
          CSV
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <span style={{ fontSize: 13, color: "#475569" }}>
          <span style={{ color: "#f1f5f9", fontWeight: 600 }}>{filtered.length}</span> gastos
        </span>
        <span style={{ color: "#334155" }}>·</span>
        <span style={{ fontSize: 13, color: "#475569" }}>
          Total: <span style={{ color: "#6366f1", fontWeight: 700 }}>
            {formatCurrency(filtered.reduce((s, e) => s + e.amount, 0))}
          </span>
        </span>
        <span style={{ color: "#334155" }}>·</span>
        <span style={{ fontSize: 13, color: "#475569" }}>
          Pagado: <span style={{ color: "#10b981", fontWeight: 600 }}>
            {formatCurrency(filtered.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0))}
          </span>
        </span>
        <span style={{ color: "#334155" }}>·</span>
        <span style={{ fontSize: 13, color: "#475569" }}>
          Pendiente: <span style={{ color: "#f43f5e", fontWeight: 600 }}>
            {formatCurrency(filtered.filter((e) => !e.paid).reduce((s, e) => s + e.amount, 0))}
          </span>
        </span>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 44 }}></th>
              <th onClick={() => toggleSort("date")} style={{ cursor: "pointer", userSelect: "none" }}>
                <span className="flex items-center gap-1">Fecha <SortIcon col="date" /></span>
              </th>
              <th>Descripción</th>
              <th onClick={() => toggleSort("category")} style={{ cursor: "pointer", userSelect: "none" }}>
                <span className="flex items-center gap-1">Categoría <SortIcon col="category" /></span>
              </th>
              <th>{isBusiness ? "Sede / Integrante" : "Ubicación / Persona"}</th>
              <th>Tipo</th>
              <th onClick={() => toggleSort("amount")} style={{ cursor: "pointer", userSelect: "none", textAlign: "right" }}>
                <span className="flex items-center gap-1 justify-end">Monto <SortIcon col="amount" /></span>
              </th>
              <th style={{ textAlign: "right" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: 48, color: "#334155" }}>
                    😶 No hay gastos que coincidan con los filtros
                  </td>
                </tr>
              ) : (
                filtered.map((expense, i) => (
                  <ExpenseRow
                    key={expense.id}
                    expense={expense}
                    index={i}
                    onEdit={() => onEdit(expense.id)}
                    onDelete={() => deleteExpense(expense.id)}
                    onTogglePaid={() => toggleExpensePaid(expense.id)}
                    memberName={members.find((m) => m.id === expense.memberId)?.name ?? expense.memberId}
                    memberAvatar={members.find((m) => m.id === expense.memberId)?.avatar ?? "👤"}
                    categories={categories}
                    locations={locations}
                  />
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExpenseRow({
  expense,
  index,
  onEdit,
  onDelete,
  onTogglePaid,
  memberName,
  memberAvatar,
  categories,
  locations,
}: {
  expense: Expense;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePaid: () => void;
  memberName: string;
  memberAvatar: string;
  categories: any[];
  locations: any[];
}) {
  const cat = getCategoryById(expense.categoryId, categories);
  const location = locations.find(l => l.id === expense.household);
  const typeColor = EXPENSE_TYPE_COLORS[expense.type];

  const confirmDelete = () => {
    if (confirm("¿Eliminar este gasto?")) onDelete();
  };

  return (
    <motion.tr
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.02, duration: 0.2 }}
      style={{ opacity: expense.paid ? 0.6 : 1 }}
    >
      <td>
        <button onClick={onTogglePaid} style={{ cursor: "pointer", color: expense.paid ? "#10b981" : "#334155" }}>
          {expense.paid ? <CheckCircle size={18} /> : <Circle size={18} />}
        </button>
      </td>
      <td>
        <span style={{ fontSize: 13, color: "#64748b" }}>
          {new Date(expense.date + "T00:00:00").toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" })}
        </span>
      </td>
      <td>
        <div style={{ maxWidth: 200 }}>
          <div style={{ fontWeight: 500, color: "#f1f5f9", fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {expense.description || cat.name}
          </div>
          {expense.notes && (
            <div style={{ fontSize: 11, color: "#475569", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {expense.notes}
            </div>
          )}
        </div>
      </td>
      <td>
        <span
          className="tag"
          style={{
            background: `${cat.color}18`,
            color: cat.color,
          }}
        >
          {cat.icon} {cat.name}
        </span>
      </td>
      <td>
        <div style={{ fontSize: 12, color: "#64748b" }}>
          {location?.icon} {location?.name || "Sin ubicación"}
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 1 }}>
          {memberAvatar} {memberName}
        </div>
      </td>
      <td>
        <span
          className="badge"
          style={{
            background: `${typeColor}18`,
            color: typeColor,
            fontSize: 10,
          }}
        >
          {expense.type === "fixed" ? "🔒" : expense.type === "extraordinary" ? "⚡" : "🔄"}{" "}
          {EXPENSE_TYPE_LABELS[expense.type]}
        </span>
      </td>
      <td style={{ textAlign: "right" }}>
        <span style={{ fontWeight: 700, fontSize: 15, color: "#f1f5f9" }}>
          {formatCurrency(expense.amount)}
        </span>
      </td>
      <td style={{ textAlign: "right" }}>
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={onEdit}
            className="tooltip-wrapper"
            style={{
              padding: "6px 8px",
              borderRadius: 8,
              background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.15)",
              color: "#818cf8",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            title="Editar"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={confirmDelete}
            style={{
              padding: "6px 8px",
              borderRadius: 8,
              background: "rgba(244,63,94,0.1)",
              border: "1px solid rgba(244,63,94,0.15)",
              color: "#fb7185",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            title="Eliminar"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </motion.tr>
  );
}
