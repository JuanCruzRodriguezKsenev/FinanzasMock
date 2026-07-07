"use client";

import React, { useState, useTransition, useMemo } from 'react';
import styles from './Debts.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { ProgressBar } from '@/shared/ui/display/ProgressBar/ProgressBar';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import DeleteButton from '@/shared/ui/controls/DeleteButton/DeleteButton';
import { useToast } from '@/shared/ui/feedback/Toast/ToastContext';
import { useDataFilters } from '@/shared/hooks/useDataFilters';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { Table } from '@/shared/ui/display/Table/Table';
import { formatCurrency } from '@/shared/utils/format';

import {
  createDebtAction,
  updateDebtAction,
  deleteDebtAction
} from '../actions';
import type { Debt } from '@/shared/services/types';

interface DebtsClientProps {
  initialDebts: Debt[];
}

const TYPE_LABEL: Record<string, string> = {
  personal_loan: "Préstamo personal",
  mortgage:      "Hipoteca",
  car_loan:      "Préstamo vehicular",
  student_loan:  "Préstamo estudiantil",
  credit_line:   "Línea de crédito",
  other:         "Otro",
};

export default function DebtsClient({ initialDebts }: DebtsClientProps) {
  const toast = useToast();
  const [debts, setDebts] = useState<Debt[]>(initialDebts);
  const [isPending, startTransition] = useTransition();

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);

  // Form States
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [type, setType] = useState<'personal_loan' | 'mortgage' | 'car_loan' | 'student_loan' | 'credit_line' | 'other'>('personal_loan');
  const [originalAmount, setOriginalAmount] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');
  const [currency, setCurrency] = useState('ARS');
  const [interestRate, setInterestRate] = useState('');
  const [installments, setInstallments] = useState('');
  const [installmentsPaid, setInstallmentsPaid] = useState('');
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [nextDueDate, setNextDueDate] = useState('');
  const [dueDay, setDueDay] = useState('');
  const [autoDebit, setAutoDebit] = useState(false);
  const [notes, setNotes] = useState('');

  // Single loop aggregation of total statistics (Vercel compliance / js-combine-iterations)
  const metrics = useMemo(() => {
    let totalOriginal = 0;
    let totalCurrent = 0;
    let autoDebitCount = 0;
    let urgentDueSoon = 0;

    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    for (const d of debts) {
      totalOriginal += d.originalAmount;
      totalCurrent += d.currentBalance;
      if (d.autoDebit) autoDebitCount++;
      if (d.nextDueDate) {
        const dueDate = new Date(d.nextDueDate);
        if (dueDate >= today && dueDate <= nextWeek) {
          urgentDueSoon++;
        }
      }
    }

    const paidTotal = totalOriginal - totalCurrent;
    const progressPercent = totalOriginal > 0 ? Math.round((paidTotal / totalOriginal) * 100) : 0;

    return {
      totalOriginal,
      totalCurrent,
      progressPercent,
      autoDebitCount,
      urgentDueSoon
    };
  }, [debts]);

  // Filters using useDataFilters
  const {
    filteredData,
    searchQuery,
    setSearchQuery,
    sortConfig,
    setSortConfig,
  } = useDataFilters(debts);

  // Add Debt Submit
  const handleAddDebt = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !originalAmount || !currentBalance) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('institution', institution.trim());
    formData.append('type', type);
    formData.append('originalAmount', originalAmount);
    formData.append('currentBalance', currentBalance);
    formData.append('currency', currency);
    formData.append('interestRate', interestRate);
    formData.append('installments', installments);
    formData.append('installmentsPaid', installmentsPaid || '0');
    formData.append('installmentAmount', installmentAmount);
    formData.append('startDate', startDate);
    formData.append('endDate', endDate);
    formData.append('nextDueDate', nextDueDate);
    formData.append('dueDay', dueDay);
    formData.append('autoDebit', autoDebit ? 'true' : 'false');
    formData.append('notes', notes.trim());

    startTransition(async () => {
      const res = await createDebtAction(null, formData);
      if (res.isOk) {
        setDebts((prev) => [res.value, ...prev]);
        setIsAddModalOpen(false);
        // Reset form
        setName('');
        setInstitution('');
        setType('personal_loan');
        setOriginalAmount('');
        setCurrentBalance('');
        setCurrency('ARS');
        setInterestRate('');
        setInstallments('');
        setInstallmentsPaid('');
        setInstallmentAmount('');
        setStartDate('');
        setEndDate('');
        setNextDueDate('');
        setDueDay('');
        setAutoDebit(false);
        setNotes('');
        toast.show("¡Deuda registrada correctamente!", "success");
      } else {
        toast.show(res.error.message || "Error al registrar deuda", "error");
      }
    });
  };

  // Edit Debt Submit
  const handleEditDebt = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingDebt) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('institution', institution.trim());
    formData.append('type', type);
    formData.append('originalAmount', originalAmount);
    formData.append('currentBalance', currentBalance);
    formData.append('currency', currency);
    formData.append('interestRate', interestRate);
    formData.append('installments', installments);
    formData.append('installmentsPaid', installmentsPaid || '0');
    formData.append('installmentAmount', installmentAmount);
    formData.append('startDate', startDate);
    formData.append('endDate', endDate);
    formData.append('nextDueDate', nextDueDate);
    formData.append('dueDay', dueDay);
    formData.append('autoDebit', autoDebit ? 'true' : 'false');
    formData.append('notes', notes.trim());

    startTransition(async () => {
      const res = await updateDebtAction(editingDebt.id, null, formData);
      if (res.isOk) {
        setDebts((prev) =>
          prev.map((d) => (d.id === editingDebt.id ? res.value : d))
        );
        setEditingDebt(null);
        toast.show("Deuda actualizada correctamente", "success");
      } else {
        toast.show(res.error.message || "Error al actualizar deuda", "error");
      }
    });
  };

  // Delete Debt Submit
  const handleDeleteDebt = async (id: string) => {
    const res = await deleteDebtAction(id);
    if (res.isOk) {
      setDebts((prev) => prev.filter((d) => d.id !== id));
      toast.show("Deuda eliminada", "success");
    } else {
      toast.show(res.error.message || "Error al eliminar deuda", "error");
    }
  };

  const openEditModal = (debt: Debt) => {
    setEditingDebt(debt);
    setName(debt.name);
    setInstitution(debt.institution || '');
    setType(debt.type);
    setOriginalAmount(String(debt.originalAmount / 100));
    setCurrentBalance(String(debt.currentBalance / 100));
    setCurrency(debt.currency);
    setInterestRate(debt.interestRate ? String(debt.interestRate) : '');
    setInstallments(debt.installments ? String(debt.installments) : '');
    setInstallmentsPaid(debt.installmentsPaid ? String(debt.installmentsPaid) : '');
    setInstallmentAmount(debt.installmentAmount ? String(debt.installmentAmount / 100) : '');
    setStartDate(debt.startDate ? debt.startDate.slice(0, 10) : '');
    setEndDate(debt.endDate ? debt.endDate.slice(0, 10) : '');
    setNextDueDate(debt.nextDueDate ? debt.nextDueDate.slice(0, 10) : '');
    setDueDay(debt.dueDay ? String(debt.dueDay) : '');
    setAutoDebit(debt.autoDebit);
    setNotes(debt.notes || '');
  };

  return (
    <div className={styles.container}>
      <Header
        greeting="Deudas"
        subtitle="Monitorea y planifica la amortización de tus deudas y préstamos."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setName('');
              setInstitution('');
              setType('personal_loan');
              setOriginalAmount('');
              setCurrentBalance('');
              setCurrency('ARS');
              setInterestRate('');
              setInstallments('');
              setInstallmentsPaid('');
              setInstallmentAmount('');
              setStartDate('');
              setEndDate('');
              setNextDueDate('');
              setDueDay('');
              setAutoDebit(false);
              setNotes('');
              setIsAddModalOpen(true);
            }}
            icon={<Icon name="plus" size={14} strokeWidth={2.5} />}
          >
            Nueva deuda
          </Button>
        }
      />

      <MetricsSection heroComponent={
        <Card className={`${styles.heroCard} ${metrics.progressPercent >= 100 ? styles.heroSuccess : styles.heroWarning}`}>
          <div className={styles.heroContent}>
            <span className={styles.heroLabel}>Progreso de amortización</span>
            <div className={styles.heroValueGroup}>
              <span className={styles.heroValue}>{metrics.progressPercent}% pagado</span>
              <span className={styles.heroSubText}>
                Saldo actual: {formatCurrency(metrics.totalCurrent / 100)}
              </span>
            </div>
            <ProgressBar
              percentage={metrics.progressPercent}
              color="rgba(255,255,255,0.9)"
              height="0.5rem"
              className={styles.heroProgress}
            />
          </div>
        </Card>
      }>
        <MetricCard
          title="Total adeudado"
          value={formatCurrency(metrics.totalCurrent / 100)}
          count={`Monto original: ${formatCurrency(metrics.totalOriginal / 100)}`}
          icon={<Icon name="dollar" size={20} />}
          isSensitive={true}
        />
        <MetricCard
          title="Vencimientos cercanos"
          value={metrics.urgentDueSoon}
          count="Próximos 7 días"
          icon={<Icon name="clock" size={20} />}
          iconBg={metrics.urgentDueSoon > 0 ? "rgba(244,63,94,0.15)" : "var(--color-success-light)"}
          iconColor={metrics.urgentDueSoon > 0 ? "var(--color-danger)" : "var(--color-success)"}
        />
        <MetricCard
          title="Débitos automáticos"
          value={metrics.autoDebitCount}
          count="Cargos programados"
          icon={<Icon name="check-circle" size={20} />}
        />
      </MetricsSection>

      <Toolbar
        search={{
          query: searchQuery,
          setQuery: setSearchQuery,
          placeholder: "Buscar por nombre, banco o concepto..."
        }}
        sort={{
          options: [
            { label: "Nombre", key: "name" },
            { label: "Saldo", key: "currentBalance" },
            { label: "Vencimiento", key: "nextDueDate" }
          ],
          config: sortConfig,
          setConfig: setSortConfig
        }}
      />

      <Card className={styles.tableCard} noPadding>
        <Table
          columns={[
            {
              key: 'name',
              header: 'Deuda / Concepto',
              render: (val: any, d: any) => (
                <div className={styles.nameCell}>
                  <span className={styles.debtName}>{d.name}</span>
                  {d.institution && <span className={styles.debtInst}>{d.institution}</span>}
                </div>
              )
            },
            {
              key: 'type',
              header: 'Tipo',
              render: (val: any) => (
                <span className={styles.typeBadge}>
                  {TYPE_LABEL[String(val)] || String(val)}
                </span>
              )
            },
            {
              key: 'currentBalance',
              header: 'Saldo pendiente',
              align: 'right',
              render: (val: any, d: any) => (
                <span className={styles.balanceVal}>
                  {formatCurrency(d.currentBalance / 100)}
                </span>
              )
            },
            {
              key: 'originalAmount',
              header: 'Monto prestado',
              align: 'right',
              render: (val: any, d: any) => formatCurrency(d.originalAmount / 100)
            },
            {
              key: 'progress',
              header: 'Progreso',
              render: (val: any, d: any) => {
                const paid = d.originalAmount - d.currentBalance;
                const pct = d.originalAmount > 0 ? Math.min(Math.round((paid / d.originalAmount) * 100), 100) : 0;
                return (
                  <div className={styles.progressCell}>
                    <ProgressBar percentage={pct} color="var(--color-primary)" height="0.3rem" />
                    <span className={styles.progressPct}>{pct}%</span>
                  </div>
                );
              }
            },
            {
              key: 'installments',
              header: 'Cuotas',
              render: (val: any, d: any) => {
                if (d.installments) {
                  return <span className={styles.installmentsVal}>{d.installmentsPaid || 0} / {d.installments}</span>;
                }
                return <span className={styles.emptyVal}>—</span>;
              }
            },
            {
              key: 'nextDueDate',
              header: 'Próx. vencimiento',
              render: (val: any) => {
                if (!val) return <span className={styles.emptyVal}>—</span>;
                const d = new Date(val);
                return <span className={styles.dateVal}>{d.toLocaleDateString('es-ES', { timeZone: 'UTC' })}</span>;
              }
            },
            {
              key: 'actions',
              header: 'Acciones',
              align: 'right',
              render: (val: any, d: any) => (
                <div className={styles.actionsCell}>
                  <Button
                    variant="outline"
                    onClick={() => openEditModal(d)}
                    icon={<Icon name="edit" size={12} />}
                    className={styles.editBtn}
                  >
                    Editar
                  </Button>
                  <DeleteButton onDelete={() => handleDeleteDebt(d.id)} />
                </div>
              )
            }
          ]}
          data={filteredData}
          emptyMessage="No hay deudas registradas en este período."
        />
      </Card>

      {/* Add Debt Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nueva Deuda / Préstamo">
        <form onSubmit={handleAddDebt} className={styles.form}>
          <FormInput
            label="Concepto o Nombre de la Deuda"
            type="text"
            placeholder="Ej. Crédito hipotecario, Préstamo Personal Galicia"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />

          <div className={styles.row}>
            <FormInput
              label="Banco o Institución Acreedora"
              type="text"
              placeholder="Ej. Banco Galicia, Concesionaria"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormSelect
              label="Tipo de Deuda"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="personal_loan">💵 Préstamo personal</option>
              <option value="mortgage">🏠 Hipoteca</option>
              <option value="car_loan">🚗 Vehicular</option>
              <option value="student_loan">🎓 Estudiantil</option>
              <option value="credit_line">💳 Línea de crédito</option>
              <option value="other">⚙️ Otro</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Monto Prestado Original"
              type="number"
              placeholder="Ej: 50000"
              value={originalAmount}
              onChange={(e) => setOriginalAmount(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Saldo Pendiente Actual"
              type="number"
              placeholder="Ej: 42000"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormSelect
              label="Moneda"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 0.5 }}
            >
              <option value="ARS">ARS ($)</option>
              <option value="USD">USD (US$)</option>
              <option value="EUR">EUR (€)</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Tasa de Interés (% Anual)"
              type="number"
              step="any"
              placeholder="Ej: 45"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Cantidad de cuotas pactadas"
              type="number"
              placeholder="Ej: 24"
              value={installments}
              onChange={(e) => setInstallments(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Cuotas ya canceladas"
              type="number"
              placeholder="Ej: 5"
              value={installmentsPaid}
              onChange={(e) => setInstallmentsPaid(e.target.value)}
              disabled={isPending || !installments}
              containerStyle={{ flex: 1 }}
            />
          </div>

          <div className={styles.row}>
            <FormInput
              label="Monto de la Cuota"
              type="number"
              placeholder="Ej: 3500"
              value={installmentAmount}
              onChange={(e) => setInstallmentAmount(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Próximo Vencimiento"
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Día de débito mensual"
              type="number"
              min="1"
              max="31"
              placeholder="Ej: 10"
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 0.5 }}
            />
          </div>

          <div className={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="autoDebit"
              checked={autoDebit}
              onChange={(e) => setAutoDebit(e.target.checked)}
              disabled={isPending}
              className={styles.checkboxInput}
            />
            <label htmlFor="autoDebit" className={styles.checkboxLabel}>
              Se debitará automáticamente de mi cuenta asociada
            </label>
          </div>

          <FormInput
            label="Notas / Descripción"
            type="text"
            placeholder="Ej. Información sobre garantías, avales, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isPending}
          />

          <FormActions
            onCancel={() => setIsAddModalOpen(false)}
            submitting={isPending}
            submitLabel="Registrar deuda"
          />
        </form>
      </Modal>

      {/* Edit Debt Modal */}
      <Modal isOpen={!!editingDebt} onClose={() => setEditingDebt(null)} title="Editar Deuda">
        <form onSubmit={handleEditDebt} className={styles.form}>
          <FormInput
            label="Concepto de la Deuda"
            type="text"
            placeholder="Ej. Crédito hipotecario"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />

          <div className={styles.row}>
            <FormInput
              label="Banco o Institución"
              type="text"
              placeholder="Ej. Banco Galicia"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormSelect
              label="Tipo de Deuda"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="personal_loan">💵 Préstamo personal</option>
              <option value="mortgage">🏠 Hipoteca</option>
              <option value="car_loan">🚗 Vehicular</option>
              <option value="student_loan">🎓 Estudiantil</option>
              <option value="credit_line">💳 Línea de crédito</option>
              <option value="other">⚙️ Otro</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Monto Prestado Original"
              type="number"
              placeholder="Ej: 50000"
              value={originalAmount}
              onChange={(e) => setOriginalAmount(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Saldo Pendiente Actual"
              type="number"
              placeholder="Ej: 42000"
              value={currentBalance}
              onChange={(e) => setCurrentBalance(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormSelect
              label="Moneda"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 0.5 }}
            >
              <option value="ARS">ARS ($)</option>
              <option value="USD">USD (US$)</option>
              <option value="EUR">EUR (€)</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Tasa de Interés"
              type="number"
              step="any"
              placeholder="Ej: 45"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Cuotas pactadas"
              type="number"
              placeholder="Ej: 24"
              value={installments}
              onChange={(e) => setInstallments(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Cuotas canceladas"
              type="number"
              placeholder="Ej: 5"
              value={installmentsPaid}
              onChange={(e) => setInstallmentsPaid(e.target.value)}
              disabled={isPending || !installments}
              containerStyle={{ flex: 1 }}
            />
          </div>

          <div className={styles.row}>
            <FormInput
              label="Monto de la Cuota"
              type="number"
              placeholder="Ej: 3500"
              value={installmentAmount}
              onChange={(e) => setInstallmentAmount(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Próximo Vencimiento"
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Día de débito mensual"
              type="number"
              min="1"
              max="31"
              placeholder="Ej: 10"
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 0.5 }}
            />
          </div>

          <div className={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="autoDebitEdit"
              checked={autoDebit}
              onChange={(e) => setAutoDebit(e.target.checked)}
              disabled={isPending}
              className={styles.checkboxInput}
            />
            <label htmlFor="autoDebitEdit" className={styles.checkboxLabel}>
              Se debitará automáticamente de mi cuenta asociada
            </label>
          </div>

          <FormInput
            label="Notas / Descripción"
            type="text"
            placeholder="Ej. Notas de la deuda..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isPending}
          />

          <FormActions
            onCancel={() => setEditingDebt(null)}
            submitting={isPending}
            submitLabel="Guardar cambios"
          />
        </form>
      </Modal>
    </div>
  );
}
