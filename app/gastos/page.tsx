"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import Header from "@/components/layout/Header";
import { Card } from "@/components/ui/index";
import ExpenseTable from "@/components/gastos/ExpenseTable";
import ExpenseForm from "@/components/gastos/ExpenseForm";
import { useFamilyStore } from "@/store/familyStore";
import { formatMonthKey } from "@/lib/utils";

export default function GastosPage() {
  const { activeMonth } = useFamilyStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();

  const handleEdit = (id: string) => {
    setEditId(id);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditId(undefined);
  };

  return (
    <div>
      <Header
        title="Gastos del Mes"
        subtitle={`${formatMonthKey(activeMonth)} — todos los movimientos`}
      />

      <div style={{ padding: 24 }}>
        <Card
          title="Registro de Gastos"
          subtitle="Todos los gastos del mes seleccionado"
          action={
            <button className="btn-primary" onClick={() => setFormOpen(true)}>
              <Plus size={15} />
              Nuevo Gasto
            </button>
          }
          noPadding
        >
          <div style={{ padding: 20 }}>
            <ExpenseTable monthKey={activeMonth} onEdit={handleEdit} />
          </div>
        </Card>
      </div>

      <ExpenseForm isOpen={formOpen} onClose={handleClose} editId={editId} />
    </div>
  );
}
