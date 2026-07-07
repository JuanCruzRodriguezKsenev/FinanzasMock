"use client";

import React, { useState, useTransition, useMemo } from 'react';
import styles from './Wealth.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import { MetricsSection } from '@/shared/ui/layout/MetricsSection/MetricsSection';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import DeleteButton from '@/shared/ui/controls/DeleteButton/DeleteButton';
import { useToast } from '@/shared/ui/feedback/Toast/ToastContext';
import { useDataFilters } from '@/shared/hooks/useDataFilters';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { formatCurrency } from '@/shared/utils/format';

import {
  createAssetAction,
  updateAssetAction,
  deleteAssetAction,
  createExpenseAction,
  createIncomeAction
} from '../actions';
import type { WealthAsset, WealthAssetExpense, WealthAssetIncome } from '@/shared/services/types';

interface WealthClientProps {
  initialAssets: WealthAsset[];
}

const TYPE_ICON: Record<string, string> = {
  real_estate: "🏠",
  vehicle: "🚗",
  other: "📦",
};

const TYPE_LABEL: Record<string, string> = {
  real_estate: "Inmueble",
  vehicle: "Vehículo",
  other: "Otro Activo",
};

const EXPENSE_TYPE_LABEL: Record<string, string> = {
  insurance: "Seguro",
  tax: "Impuesto / Patente",
  maintenance: "Mantenimiento",
  service: "Service técnico",
  repair: "Reparación",
  hoa: "Expensas / HOA",
  other: "Otro Gasto",
};

const FREQ_LABEL: Record<string, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  yearly: "Anual",
  one_time: "Único",
};

export default function WealthClient({ initialAssets }: WealthClientProps) {
  const toast = useToast();
  const [assets, setAssets] = useState<WealthAsset[]>(initialAssets);
  const [isPending, startTransition] = useTransition();

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null);
  const [activeTabs, setActiveTabs] = useState<Record<string, 'info' | 'expenses' | 'income' | 'edit'>>({});

  // Inline forms visibility states
  const [showAddExpenseFor, setShowAddExpenseFor] = useState<string | null>(null);
  const [showAddIncomeFor, setShowAddIncomeFor] = useState<string | null>(null);

  // Form States - Asset
  const [name, setName] = useState('');
  const [type, setType] = useState<'real_estate' | 'vehicle' | 'other'>('real_estate');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState('');
  const [acquiredAt, setAcquiredAt] = useState('');
  const [address, setAddress] = useState('');
  const [squareMeters, setSquareMeters] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [licensePlate, setLicensePlate] = useState('');

  // Form States - Expense (Inline)
  const [expenseName, setExpenseName] = useState('');
  const [expenseType, setExpenseType] = useState<'insurance' | 'tax' | 'maintenance' | 'service' | 'repair' | 'hoa' | 'other'>('maintenance');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCurrency, setExpenseCurrency] = useState('USD');
  const [expenseFrequency, setExpenseFrequency] = useState<'monthly' | 'quarterly' | 'yearly' | 'one_time'>('monthly');
  const [expenseNextDue, setExpenseNextDue] = useState('');

  // Form States - Income (Inline)
  const [incomeType, setIncomeType] = useState<'rent' | 'other'>('rent');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeCurrency, setIncomeCurrency] = useState('USD');
  const [incomeFrequency, setIncomeFrequency] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [tenantName, setTenantName] = useState('');
  const [contractStart, setContractStart] = useState('');
  const [contractEnd, setContractEnd] = useState('');

  // JS linear-time calculations (Vercel compliance / js-combine-iterations)
  const summaryMetrics = useMemo(() => {
    let totalValueUSD = 0;
    let totalValueARS = 0;
    let monthlyIncomeUSD = 0;
    let monthlyExpenseUSD = 0;

    for (const asset of assets) {
      const val = asset.currentValue / 100;
      if (asset.currency === 'USD') {
        totalValueUSD += val;
      } else {
        totalValueARS += val;
      }

      // Aggregate Active Incomes
      if (asset.income) {
        for (const inc of asset.income) {
          if (inc.isActive) {
            const amount = inc.amount / 100;
            const factor = inc.frequency === 'monthly' ? 1 : inc.frequency === 'quarterly' ? 1/3 : 1/12;
            const monthlyVal = amount * factor;
            if (inc.currency === 'USD') {
              monthlyIncomeUSD += monthlyVal;
            } else {
              // rough conversion for summary ARS -> USD (approx 1000)
              monthlyIncomeUSD += monthlyVal / 1000;
            }
          }
        }
      }

      // Aggregate Active Expenses
      if (asset.expenses) {
        for (const exp of asset.expenses) {
          if (exp.isActive) {
            const amount = exp.amount / 100;
            const factor = exp.frequency === 'monthly' ? 1 : exp.frequency === 'quarterly' ? 1/3 : exp.frequency === 'yearly' ? 1/12 : 0;
            const monthlyVal = amount * factor;
            if (exp.currency === 'USD') {
              monthlyExpenseUSD += monthlyVal;
            } else {
              monthlyExpenseUSD += monthlyVal / 1000;
            }
          }
        }
      }
    }

    return {
      totalValueUSD,
      totalValueARS,
      monthlyIncomeUSD,
      monthlyExpenseUSD
    };
  }, [assets]);

  // Filters using useDataFilters
  const {
    filteredData,
    searchQuery,
    setSearchQuery,
    sortConfig,
    setSortConfig,
  } = useDataFilters(assets);

  // Add Asset Submit
  async function handleAddAsset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !purchasePrice || !currentValue) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('type', type);
    formData.append('purchasePrice', purchasePrice);
    formData.append('currentValue', currentValue);
    formData.append('currency', currency);
    formData.append('description', description.trim());
    formData.append('acquiredAt', acquiredAt);

    if (type === 'real_estate') {
      formData.append('address', address.trim());
      formData.append('squareMeters', squareMeters);
    } else if (type === 'vehicle') {
      formData.append('brand', brand.trim());
      formData.append('model', model.trim());
      formData.append('year', year);
      formData.append('licensePlate', licensePlate.trim());
    }

    startTransition(async () => {
      const res = await createAssetAction(null, formData);
      if (res.isOk) {
        const newAsset: WealthAsset = {
          ...res.value,
          expenses: [],
          income: []
        };
        setAssets((prev) => [newAsset, ...prev]);
        setIsAddModalOpen(false);
        // Reset form
        setName('');
        setType('real_estate');
        setPurchasePrice('');
        setCurrentValue('');
        setCurrency('USD');
        setDescription('');
        setAcquiredAt('');
        setAddress('');
        setSquareMeters('');
        setBrand('');
        setModel('');
        setYear('');
        setLicensePlate('');
        toast.show("¡Bien registrado correctamente!", "success");
      } else {
        toast.show(res.error.message || "Error al registrar el bien", "error");
      }
    });
  }

  // Edit Asset Submit
  async function handleEditAsset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!openAccordionId || !name.trim()) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('type', type);
    formData.append('purchasePrice', purchasePrice);
    formData.append('currentValue', currentValue);
    formData.append('currency', currency);
    formData.append('description', description.trim());
    formData.append('acquiredAt', acquiredAt);

    if (type === 'real_estate') {
      formData.append('address', address.trim());
      formData.append('squareMeters', squareMeters);
    } else if (type === 'vehicle') {
      formData.append('brand', brand.trim());
      formData.append('model', model.trim());
      formData.append('year', year);
      formData.append('licensePlate', licensePlate.trim());
    }

    startTransition(async () => {
      const res = await updateAssetAction(openAccordionId, null, formData);
      if (res.isOk) {
        setAssets((prev) =>
          prev.map((a) => (a.id === openAccordionId ? { ...a, ...res.value } : a))
        );
        // Change tab back to info
        setActiveTabs((prev) => ({ ...prev, [openAccordionId]: 'info' }));
        toast.show("Bien actualizado correctamente", "success");
      } else {
        toast.show(res.error.message || "Error al actualizar el bien", "error");
      }
    });
  }

  // Delete Asset Submit
  async function handleDeleteAsset(id: string) {
    const res = await deleteAssetAction(id);
    if (res.isOk) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
      if (openAccordionId === id) setOpenAccordionId(null);
      toast.show("Bien eliminado correctamente", "success");
    } else {
      toast.show(res.error.message || "Error al eliminar el bien", "error");
    }
  }

  // Add Expense Inline Submit
  async function handleAddExpense(e: React.FormEvent<HTMLFormElement>, assetId: string) {
    e.preventDefault();
    if (!expenseName.trim() || !expenseAmount) return;

    const formData = new FormData();
    formData.append('assetId', assetId);
    formData.append('name', expenseName.trim());
    formData.append('type', expenseType);
    formData.append('amount', expenseAmount);
    formData.append('currency', expenseCurrency);
    formData.append('frequency', expenseFrequency);
    formData.append('nextDueDate', expenseNextDue);

    startTransition(async () => {
      const res = await createExpenseAction(null, formData);
      if (res.isOk) {
        setAssets((prev) =>
          prev.map((a) => {
            if (a.id === assetId) {
              return {
                ...a,
                expenses: [...(a.expenses || []), res.value]
              };
            }
            return a;
          })
        );
        setShowAddExpenseFor(null);
        // Reset inputs
        setExpenseName('');
        setExpenseAmount('');
        setExpenseNextDue('');
        toast.show("Gasto de mantenimiento añadido", "success");
      } else {
        toast.show(res.error.message || "Error al añadir gasto", "error");
      }
    });
  }

  // Add Income Inline Submit
  async function handleAddIncome(e: React.FormEvent<HTMLFormElement>, assetId: string) {
    e.preventDefault();
    if (!incomeAmount) return;

    const formData = new FormData();
    formData.append('assetId', assetId);
    formData.append('type', incomeType);
    formData.append('amount', incomeAmount);
    formData.append('currency', incomeCurrency);
    formData.append('frequency', incomeFrequency);
    formData.append('tenantName', tenantName.trim());
    formData.append('contractStart', contractStart);
    formData.append('contractEnd', contractEnd);

    startTransition(async () => {
      const res = await createIncomeAction(null, formData);
      if (res.isOk) {
        setAssets((prev) =>
          prev.map((a) => {
            if (a.id === assetId) {
              return {
                ...a,
                income: [...(a.income || []), res.value]
              };
            }
            return a;
          })
        );
        setShowAddIncomeFor(null);
        // Reset inputs
        setIncomeAmount('');
        setTenantName('');
        setContractStart('');
        setContractEnd('');
        toast.show("Ingreso/Renta añadida correctamente", "success");
      } else {
        toast.show(res.error.message || "Error al añadir renta", "error");
      }
    });
  }

  function toggleAccordion(id: string) {
    if (openAccordionId === id) {
      setOpenAccordionId(null);
    } else {
      setOpenAccordionId(id);
      if (!activeTabs[id]) {
        setActiveTabs((prev) => ({ ...prev, [id]: 'info' }));
      }
    }
  }

  function selectTab(id: string, tab: 'info' | 'expenses' | 'income' | 'edit', asset?: WealthAsset) {
    setActiveTabs((prev) => ({ ...prev, [id]: tab }));
    if (tab === 'edit' && asset) {
      setName(asset.name);
      setType(asset.type);
      setPurchasePrice(String(asset.purchasePrice / 100));
      setCurrentValue(String(asset.currentValue / 100));
      setCurrency(asset.currency);
      setDescription(asset.description || '');
      setAcquiredAt(asset.acquiredAt ? asset.acquiredAt.slice(0, 10) : '');
      setAddress(asset.address || '');
      setSquareMeters(asset.squareMeters ? String(asset.squareMeters) : '');
      setBrand(asset.brand || '');
      setModel(asset.model || '');
      setYear(asset.year ? String(asset.year) : '');
      setLicensePlate(asset.licensePlate || '');
    }
  }

  return (
    <div className={styles.container}>
      <Header
        greeting="Patrimonio"
        subtitle="Administra tus inmuebles, vehículos y otros bienes físicos junto a sus gastos e ingresos."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setName('');
              setType('real_estate');
              setPurchasePrice('');
              setCurrentValue('');
              setCurrency('USD');
              setDescription('');
              setAcquiredAt('');
              setAddress('');
              setSquareMeters('');
              setBrand('');
              setModel('');
              setYear('');
              setLicensePlate('');
              setIsAddModalOpen(true);
            }}
            icon={<Icon name="plus" size={14} strokeWidth={2.5} />}
          >
            Nuevo bien
          </Button>
        }
      />

      <MetricsSection>
        <MetricCard
          title="Bienes en USD"
          value={formatCurrency(summaryMetrics.totalValueUSD)}
          count="Valor de mercado"
          icon={<Icon name="vault" size={20} />}
          isSensitive={true}
        />
        <MetricCard
          title="Bienes en ARS"
          value={formatCurrency(summaryMetrics.totalValueARS)}
          count="Valor de mercado"
          icon={<Icon name="bank" size={20} />}
          isSensitive={true}
        />
        <MetricCard
          title="Flujo neto estimado (mensual)"
          value={formatCurrency(summaryMetrics.monthlyIncomeUSD - summaryMetrics.monthlyExpenseUSD)}
          count={`+${formatCurrency(summaryMetrics.monthlyIncomeUSD)} rentas / -${formatCurrency(summaryMetrics.monthlyExpenseUSD)} gastos`}
          icon={<Icon name="trending-up" size={20} />}
          isSensitive={true}
          isDanger={summaryMetrics.monthlyExpenseUSD > summaryMetrics.monthlyIncomeUSD}
          iconBg={summaryMetrics.monthlyIncomeUSD >= summaryMetrics.monthlyExpenseUSD ? "var(--color-success-light)" : "var(--color-danger-light)"}
          iconColor={summaryMetrics.monthlyIncomeUSD >= summaryMetrics.monthlyExpenseUSD ? "var(--color-success)" : "var(--color-danger)"}
        />
      </MetricsSection>

      <Toolbar
        search={{
          query: searchQuery,
          setQuery: setSearchQuery,
          placeholder: "Buscar por nombre, tipo, dirección..."
        }}
        sort={{
          options: [
            { label: "Nombre", key: "name" },
            { label: "Valor estimado", key: "currentValue" }
          ],
          config: sortConfig,
          setConfig: setSortConfig
        }}
      />

      {filteredData.length === 0 ? (
        <Card className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Icon name="bank" size={48} strokeWidth={1} />
          </div>
          <h3>No se encontraron bienes</h3>
          <p>
            {searchQuery
              ? "Prueba buscando con otro término."
              : "Registra tu primer activo fijo para empezar el seguimiento."}
          </p>
        </Card>
      ) : (
        <div className={styles.accordionContainer}>
          {filteredData.map((asset) => {
            const isOpen = openAccordionId === asset.id;
            const activeTab = activeTabs[asset.id] || 'info';
            const gainLoss = asset.currentValue - asset.purchasePrice;
            const gainLossPct = asset.purchasePrice > 0
              ? (gainLoss / asset.purchasePrice) * 100
              : 0;

            return (
              <div key={asset.id} className={`${styles.accordionItem} ${isOpen ? styles.accordionItemOpen : ''}`}>
                {/* Accordion Trigger Header */}
                <div className={styles.accordionHeader} onClick={() => toggleAccordion(asset.id)}>
                  <div className={styles.headerLeft}>
                    <span className={styles.typeIcon}>{TYPE_ICON[asset.type]}</span>
                    <div className={styles.assetMeta}>
                      <span className={styles.assetName}>{asset.name}</span>
                      <span className={styles.assetType}>{TYPE_LABEL[asset.type]}</span>
                    </div>
                  </div>
                  <div className={styles.headerRight}>
                    <div className={styles.headerValueGroup}>
                      <span className={styles.currentVal}>
                        {formatCurrency(asset.currentValue / 100)}
                      </span>
                      <span className={`${styles.gainLossBadge} ${gainLoss >= 0 ? styles.gain : styles.loss}`}>
                        {gainLoss >= 0 ? '+' : ''}{gainLossPct.toFixed(1)}%
                      </span>
                    </div>
                    <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>
                      <Icon name="chevron-down" size={16} />
                    </span>
                    <span onClick={e => e.stopPropagation()} className={styles.deleteBtnWrapper}>
                      <DeleteButton onDelete={() => handleDeleteAsset(asset.id)} />
                    </span>
                  </div>
                </div>

                {/* Accordion Expandable Body */}
                {isOpen && (
                  <div className={styles.accordionBody}>
                    {/* Tabs Navigation */}
                    <div className={styles.tabsHeader}>
                      <button
                        className={`${styles.tabBtn} ${activeTab === 'info' ? styles.tabActive : ''}`}
                        onClick={() => selectTab(asset.id, 'info')}
                      >
                        Información
                      </button>
                      <button
                        className={`${styles.tabBtn} ${activeTab === 'expenses' ? styles.tabActive : ''}`}
                        onClick={() => selectTab(asset.id, 'expenses')}
                      >
                        Mantenimiento y Gastos ({asset.expenses?.length || 0})
                      </button>
                      <button
                        className={`${styles.tabBtn} ${activeTab === 'income' ? styles.tabActive : ''}`}
                        onClick={() => selectTab(asset.id, 'income')}
                      >
                        Rentas e Ingresos ({asset.income?.length || 0})
                      </button>
                      <button
                        className={`${styles.tabBtn} ${activeTab === 'edit' ? styles.tabActive : ''}`}
                        onClick={() => selectTab(asset.id, 'edit', asset)}
                      >
                        ✏️ Editar Bien
                      </button>
                    </div>

                    {/* Tab Content: INFO */}
                    {activeTab === 'info' && (
                      <div className={styles.tabContent}>
                        <div className={styles.infoGrid}>
                          <div>
                            <span className={styles.fieldLabel}>Precio de adquisición</span>
                            <span className={styles.fieldVal}>{formatCurrency(asset.purchasePrice / 100)}</span>
                          </div>
                          <div>
                            <span className={styles.fieldLabel}>Valor estimado actual</span>
                            <span className={styles.fieldVal}>{formatCurrency(asset.currentValue / 100)}</span>
                          </div>
                          <div>
                            <span className={styles.fieldLabel}>Rentabilidad acumulada</span>
                            <span className={`${styles.fieldVal} ${gainLoss >= 0 ? styles.gainText : styles.lossText}`}>
                              {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss / 100)} ({gainLossPct.toFixed(2)}%)
                            </span>
                          </div>
                          {asset.acquiredAt && (
                            <div>
                              <span className={styles.fieldLabel}>Fecha de compra</span>
                              <span className={styles.fieldVal}>{new Date(asset.acquiredAt).toLocaleDateString('es-ES', { timeZone: 'UTC' })}</span>
                            </div>
                          )}
                        </div>

                        {asset.type === 'real_estate' && (
                          <div className={styles.typeSpecificDetails}>
                            {asset.address && <p>📍 <strong>Dirección:</strong> {asset.address}</p>}
                            {asset.squareMeters && <p>📐 <strong>Superficie:</strong> {asset.squareMeters} m²</p>}
                          </div>
                        )}

                        {asset.type === 'vehicle' && (
                          <div className={styles.typeSpecificDetails}>
                            <p>
                              🚗 <strong>Detalles:</strong> {[asset.brand, asset.model, asset.year].filter(Boolean).join(' · ')}
                            </p>
                            {asset.licensePlate && <p>🆔 <strong>Matrícula/Patente:</strong> {asset.licensePlate}</p>}
                          </div>
                        )}

                        {asset.description && (
                          <div className={styles.descriptionBlock}>
                            <strong>Notas de descripción:</strong>
                            <p>{asset.description}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tab Content: EXPENSES */}
                    {activeTab === 'expenses' && (
                      <div className={styles.tabContent}>
                        <div className={styles.tabSubHeader}>
                          <h4>Gastos registrados</h4>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setExpenseName('');
                              setExpenseAmount('');
                              setExpenseCurrency(asset.currency);
                              setExpenseNextDue('');
                              setShowAddExpenseFor(showAddExpenseFor === asset.id ? null : asset.id);
                            }}
                            icon={<Icon name="plus" size={12} />}
                            className={styles.addRecordBtn}
                          >
                            Agregar Gasto
                          </Button>
                        </div>

                        {showAddExpenseFor === asset.id && (
                          <form onSubmit={(e) => handleAddExpense(e, asset.id)} className={`${styles.inlineForm} ${styles.form}`}>
                            <div className={styles.row}>
                              <FormInput
                                label="Concepto del gasto"
                                type="text"
                                placeholder="Ej. Seguro contra terceros, Impuestos inmobiliarios"
                                value={expenseName}
                                onChange={(e) => setExpenseName(e.target.value)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 2 }}
                              />
                              <FormSelect
                                label="Tipo de Gasto"
                                value={expenseType}
                                onChange={(e) => setExpenseType(e.target.value as any)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              >
                                {Object.entries(EXPENSE_TYPE_LABEL).map(([k, v]) => (
                                  <option key={k} value={k}>{v}</option>
                                ))}
                              </FormSelect>
                            </div>
                            <div className={styles.row}>
                              <FormInput
                                label="Monto"
                                type="number"
                                placeholder="Monto"
                                value={expenseAmount}
                                onChange={(e) => setExpenseAmount(e.target.value)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1.5 }}
                              />
                              <FormSelect
                                label="Moneda"
                                value={expenseCurrency}
                                onChange={(e) => setExpenseCurrency(e.target.value)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 0.8 }}
                              >
                                <option value="ARS">ARS ($)</option>
                                <option value="USD">USD (US$)</option>
                                <option value="EUR">EUR (€)</option>
                              </FormSelect>
                              <FormSelect
                                label="Frecuencia"
                                value={expenseFrequency}
                                onChange={(e) => setExpenseFrequency(e.target.value as any)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              >
                                {Object.entries(FREQ_LABEL).map(([k, v]) => (
                                  <option key={k} value={k}>{v}</option>
                                ))}
                              </FormSelect>
                              <FormInput
                                label="Fecha Vencimiento"
                                type="date"
                                value={expenseNextDue}
                                onChange={(e) => setExpenseNextDue(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 1.2 }}
                              />
                            </div>
                            <FormActions
                              onCancel={() => setShowAddExpenseFor(null)}
                              submitting={isPending}
                              submitLabel="Añadir gasto"
                            />
                          </form>
                        )}

                        {asset.expenses && asset.expenses.length > 0 ? (
                          <div className={styles.recordsList}>
                            {asset.expenses.map((exp) => (
                              <div key={exp.id} className={styles.recordRow}>
                                <div className={styles.recordMeta}>
                                  <span className={styles.recordName}>{exp.name}</span>
                                  <span className={styles.recordSub}>
                                    {EXPENSE_TYPE_LABEL[exp.type]} · {FREQ_LABEL[exp.frequency]}
                                    {exp.nextDueDate && ` · Vence: ${new Date(exp.nextDueDate).toLocaleDateString('es-ES', { timeZone: 'UTC' })}`}
                                  </span>
                                </div>
                                <span className={styles.recordExpenseAmt}>
                                  -{formatCurrency(exp.amount / 100)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className={styles.noRecords}>Sin gastos de mantenimiento asociados.</p>
                        )}
                      </div>
                    )}

                    {/* Tab Content: INCOME */}
                    {activeTab === 'income' && (
                      <div className={styles.tabContent}>
                        <div className={styles.tabSubHeader}>
                          <h4>Rentas e Ingresos generados</h4>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setIncomeAmount('');
                              setIncomeCurrency(asset.currency);
                              setTenantName('');
                              setContractStart('');
                              setContractEnd('');
                              setShowAddIncomeFor(showAddIncomeFor === asset.id ? null : asset.id);
                            }}
                            icon={<Icon name="plus" size={12} />}
                            className={styles.addRecordBtn}
                          >
                            Agregar Renta
                          </Button>
                        </div>

                        {showAddIncomeFor === asset.id && (
                          <form onSubmit={(e) => handleAddIncome(e, asset.id)} className={`${styles.inlineForm} ${styles.form}`}>
                            <div className={styles.row}>
                              <FormSelect
                                label="Tipo de ingreso"
                                value={incomeType}
                                onChange={(e) => setIncomeType(e.target.value as any)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              >
                                <option value="rent">🏢 Alquiler</option>
                                <option value="other">⚙️ Otro ingreso</option>
                              </FormSelect>
                              <FormInput
                                label="Monto"
                                type="number"
                                placeholder="Monto"
                                value={incomeAmount}
                                onChange={(e) => setIncomeAmount(e.target.value)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1.5 }}
                              />
                              <FormSelect
                                label="Moneda"
                                value={incomeCurrency}
                                onChange={(e) => setIncomeCurrency(e.target.value)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 0.8 }}
                              >
                                <option value="ARS">ARS ($)</option>
                                <option value="USD">USD (US$)</option>
                                <option value="EUR">EUR (€)</option>
                              </FormSelect>
                              <FormSelect
                                label="Frecuencia"
                                value={incomeFrequency}
                                onChange={(e) => setIncomeFrequency(e.target.value as any)}
                                required
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              >
                                <option value="monthly">Mensual</option>
                                <option value="quarterly">Trimestral</option>
                                <option value="yearly">Anual</option>
                              </FormSelect>
                            </div>
                            <div className={styles.row}>
                              <FormInput
                                label="Inquilino / Contraparte (Opcional)"
                                type="text"
                                placeholder="Nombre inquilino"
                                value={tenantName}
                                onChange={(e) => setTenantName(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 1.5 }}
                              />
                              <FormInput
                                label="Inicio contrato"
                                type="date"
                                value={contractStart}
                                onChange={(e) => setContractStart(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              />
                              <FormInput
                                label="Fin contrato"
                                type="date"
                                value={contractEnd}
                                onChange={(e) => setContractEnd(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              />
                            </div>
                            <FormActions
                              onCancel={() => setShowAddIncomeFor(null)}
                              submitting={isPending}
                              submitLabel="Añadir renta"
                            />
                          </form>
                        )}

                        {asset.income && asset.income.length > 0 ? (
                          <div className={styles.recordsList}>
                            {asset.income.map((inc) => (
                              <div key={inc.id} className={styles.recordRow}>
                                <div className={styles.recordMeta}>
                                  <span className={styles.recordName}>
                                    {inc.type === 'rent' ? `Alquiler` : `Ingreso regular`}
                                    {inc.tenantName && ` (Inquilino: ${inc.tenantName})`}
                                  </span>
                                  <span className={styles.recordSub}>
                                    Frecuencia: {FREQ_LABEL[inc.frequency]}
                                    {inc.contractStart && ` · Contrato: ${new Date(inc.contractStart).toLocaleDateString('es-ES', { timeZone: 'UTC' })} a ${inc.contractEnd ? new Date(inc.contractEnd).toLocaleDateString('es-ES', { timeZone: 'UTC' }) : 'Indefinido'}`}
                                  </span>
                                </div>
                                <span className={styles.recordIncomeAmt}>
                                  +{formatCurrency(inc.amount / 100)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className={styles.noRecords}>Sin rentas de alquiler registradas.</p>
                        )}
                      </div>
                    )}

                    {/* Tab Content: EDIT ASSET */}
                    {activeTab === 'edit' && (
                      <div className={styles.tabContent}>
                        <form onSubmit={handleEditAsset} className={styles.form}>
                          <FormInput
                            label="Nombre del bien"
                            type="text"
                            placeholder="Ej. Departamento Palermo"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            disabled={isPending}
                          />

                          <div className={styles.row}>
                            <FormSelect
                              label="Precio original de compra"
                              value={currency}
                              onChange={(e) => setCurrency(e.target.value)}
                              required
                              disabled={isPending}
                              containerStyle={{ flex: 0.5 }}
                            >
                              <option value="USD">USD (US$)</option>
                              <option value="ARS">ARS ($)</option>
                              <option value="EUR">EUR (€)</option>
                            </FormSelect>
                            <FormInput
                              label="Precio de Compra"
                              type="number"
                              placeholder="Ej. 120000"
                              value={purchasePrice}
                              onChange={(e) => setPurchasePrice(e.target.value)}
                              required
                              disabled={isPending}
                              containerStyle={{ flex: 1.5 }}
                            />
                            <FormInput
                              label="Valor estimado de mercado actual"
                              type="number"
                              placeholder="Ej. 135000"
                              value={currentValue}
                              onChange={(e) => setCurrentValue(e.target.value)}
                              required
                              disabled={isPending}
                              containerStyle={{ flex: 1.5 }}
                            />
                          </div>

                          <div className={styles.row}>
                            <FormInput
                              label="Fecha de Adquisición"
                              type="date"
                              value={acquiredAt}
                              onChange={(e) => setAcquiredAt(e.target.value)}
                              disabled={isPending}
                              containerStyle={{ flex: 1 }}
                            />
                          </div>

                          {type === 'real_estate' && (
                            <div className={styles.row}>
                              <FormInput
                                label="Dirección del inmueble"
                                type="text"
                                placeholder="Ej. Av. Santa Fe 3400, CABA"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 2 }}
                              />
                              <FormInput
                                label="Superficie total (m²)"
                                type="number"
                                placeholder="Ej. 85"
                                value={squareMeters}
                                onChange={(e) => setSquareMeters(e.target.value)}
                                disabled={isPending}
                                containerStyle={{ flex: 1 }}
                              />
                            </div>
                          )}

                          {type === 'vehicle' && (
                            <>
                              <div className={styles.row}>
                                <FormInput
                                  label="Marca"
                                  type="text"
                                  placeholder="Ej. Ford"
                                  value={brand}
                                  onChange={(e) => setBrand(e.target.value)}
                                  disabled={isPending}
                                  containerStyle={{ flex: 1 }}
                                />
                                <FormInput
                                  label="Modelo"
                                  type="text"
                                  placeholder="Ej. Focus"
                                  value={model}
                                  onChange={(e) => setModel(e.target.value)}
                                  disabled={isPending}
                                  containerStyle={{ flex: 1 }}
                                />
                              </div>
                              <div className={styles.row}>
                                <FormInput
                                  label="Año de fabricación"
                                  type="number"
                                  min="1900"
                                  max="2100"
                                  placeholder="Ej. 2018"
                                  value={year}
                                  onChange={(e) => setYear(e.target.value)}
                                  disabled={isPending}
                                  containerStyle={{ flex: 1 }}
                                />
                                <FormInput
                                  label="Patente / Matrícula"
                                  type="text"
                                  placeholder="Ej. AA123BB"
                                  value={licensePlate}
                                  onChange={(e) => setLicensePlate(e.target.value)}
                                  disabled={isPending}
                                  containerStyle={{ flex: 1 }}
                                />
                              </div>
                            </>
                          )}

                          <FormInput
                            label="Notas adicionales"
                            type="text"
                            placeholder="Ej. Observaciones..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isPending}
                          />

                          <FormActions
                            onCancel={() => selectTab(asset.id, 'info')}
                            submitting={isPending}
                            submitLabel="Guardar cambios"
                          />
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Asset Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nuevo Activo / Bien">
        <form onSubmit={handleAddAsset} className={styles.form}>
          <FormInput
            label="Concepto o Nombre del Bien"
            type="text"
            placeholder="Ej. Departamento Palermo, Toyota Corolla"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />

          <div className={styles.row}>
            <FormSelect
              label="Tipo de Bien"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="real_estate">🏠 Inmueble (Casa, Oficina)</option>
              <option value="vehicle">🚗 Vehículo (Automóvil, Moto)</option>
              <option value="other">📦 Otro Activo Físico</option>
            </FormSelect>
            <FormSelect
              label="Moneda"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 0.5 }}
            >
              <option value="USD">USD (US$)</option>
              <option value="ARS">ARS ($)</option>
              <option value="EUR">EUR (€)</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Precio de Compra"
              type="number"
              placeholder="Ej. 120000"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Valor estimado de mercado actual"
              type="number"
              placeholder="Ej. 135000"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          <div className={styles.row}>
            <FormInput
              label="Fecha de Adquisición"
              type="date"
              value={acquiredAt}
              onChange={(e) => setAcquiredAt(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          {type === 'real_estate' && (
            <div className={styles.row}>
              <FormInput
                label="Dirección del inmueble"
                type="text"
                placeholder="Ej. Av. Santa Fe 3400, CABA"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={isPending}
                containerStyle={{ flex: 2 }}
              />
              <FormInput
                label="Superficie total (m²)"
                type="number"
                placeholder="Ej. 85"
                value={squareMeters}
                onChange={(e) => setSquareMeters(e.target.value)}
                disabled={isPending}
                containerStyle={{ flex: 1 }}
              />
            </div>
          )}

          {type === 'vehicle' && (
            <>
              <div className={styles.row}>
                <FormInput
                  label="Marca"
                  type="text"
                  placeholder="Ej. Ford"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Modelo"
                  type="text"
                  placeholder="Ej. Focus"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
              </div>
              <div className={styles.row}>
                <FormInput
                  label="Año de fabricación"
                  type="number"
                  min="1900"
                  max="2100"
                  placeholder="Ej. 2018"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Patente / Matrícula"
                  type="text"
                  placeholder="Ej. AA123BB"
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
              </div>
            </>
          )}

          <FormInput
            label="Notas adicionales"
            type="text"
            placeholder="Ej. Información sobre garantías, estado, etc."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isPending}
          />

          <FormActions
            onCancel={() => setIsAddModalOpen(false)}
            submitting={isPending}
            submitLabel="Registrar bien"
          />
        </form>
      </Modal>
    </div>
  );
}
