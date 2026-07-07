"use client";

import React, { useState, useTransition } from 'react';
import styles from './Cards.module.css';
import { Card as UICard } from '@/shared/ui/display/Card/Card';
import { Button } from '@/shared/ui/forms/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Header } from '@/shared/ui/layout/Header/Header';
import { FormInput } from '@/shared/ui/forms/Form/FormInput';
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect';
import { FormActions } from '@/shared/ui/forms/Form/FormActions';
import { Badge } from '@/shared/ui/display/Badge/Badge';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import DeleteButton from '@/shared/ui/controls/DeleteButton/DeleteButton';
import { useToast } from '@/shared/ui/feedback/Toast/ToastContext';
import { useDataFilters } from '@/shared/hooks/useDataFilters';
import { Toolbar } from '@/shared/ui/display/toolbar/Toolbar';
import { formatCurrency } from '@/shared/utils/format';

import {
  createCardAction,
  updateCardAction,
  deleteCardAction
} from '../actions/cards';
import type { Card } from '@/shared/services/types';
import type { Account } from '@/shared/db/db';

interface CardsClientProps {
  initialCards: Card[];
  accounts: Account[];
}

export default function CardsClient({ initialCards, accounts }: CardsClientProps) {
  const toast = useToast();
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [isPending, startTransition] = useTransition();

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  // Form States
  const [accountId, setAccountId] = useState('');
  const [cardType, setCardType] = useState<'debit' | 'credit'>('debit');
  const [network, setNetwork] = useState<'visa' | 'mastercard' | 'amex' | 'other'>('visa');
  const [label, setLabel] = useState('');
  const [lastFour, setLastFour] = useState('');
  const [limit, setLimit] = useState('');
  const [currentBalance, setCurrentBalance] = useState('');
  const [closingDay, setClosingDay] = useState('');
  const [dueDay, setDueDay] = useState('');
  const [autoDebit, setAutoDebit] = useState(false);

  // Filters using useDataFilters
  const {
    filteredData,
    searchQuery,
    setSearchQuery,
    sortConfig,
    setSortConfig,
  } = useDataFilters(cards);

  // Find Account Details by ID
  function getAccountInfo(accId: string) {
    return accounts.find(a => a.id === accId) || { name: '—', institution: '—', currency: 'ARS' };
  }

  // Add Card Submit
  async function handleAddCard(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accountId) {
      toast.show("Debes seleccionar una cuenta asociada", "error");
      return;
    }

    const formData = new FormData();
    formData.append('accountId', accountId);
    formData.append('type', cardType);
    formData.append('network', network);
    formData.append('label', label.trim());
    formData.append('lastFour', lastFour.trim());
    formData.append('limit', limit || '0');
    formData.append('currentBalance', currentBalance || '0');
    if (cardType === 'credit') {
      formData.append('closingDay', closingDay);
      formData.append('dueDay', dueDay);
      formData.append('autoDebit', autoDebit ? 'true' : 'false');
    }

    startTransition(async () => {
      const res = await createCardAction(null, formData);
      if (res.isOk) {
        setCards((prev) => [res.value, ...prev]);
        setIsAddModalOpen(false);
        // Reset form
        setAccountId('');
        setCardType('debit');
        setNetwork('visa');
        setLabel('');
        setLastFour('');
        setLimit('');
        setCurrentBalance('');
        setClosingDay('');
        setDueDay('');
        setAutoDebit(false);
        toast.show("Tarjeta creada exitosamente", "success");
      } else {
        toast.show(res.error.message || "Error al crear la tarjeta", "error");
      }
    });
  };

  // Edit Card Submit
  async function handleEditCard(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingCard) return;

    const formData = new FormData();
    formData.append('accountId', editingCard.accountId);
    formData.append('type', cardType);
    formData.append('network', network);
    formData.append('label', label.trim());
    formData.append('lastFour', lastFour.trim());
    formData.append('limit', limit || '0');
    formData.append('currentBalance', currentBalance || '0');
    if (cardType === 'credit') {
      formData.append('closingDay', closingDay);
      formData.append('dueDay', dueDay);
      formData.append('autoDebit', autoDebit ? 'true' : 'false');
    }

    startTransition(async () => {
      const res = await updateCardAction(editingCard.id, null, formData);
      if (res.isOk) {
        setCards((prev) =>
          prev.map((c) => (c.id === editingCard.id ? res.value : c))
        );
        setEditingCard(null);
        toast.show("Tarjeta actualizada correctamente", "success");
      } else {
        toast.show(res.error.message || "Error al actualizar la tarjeta", "error");
      }
    });
  };

  // Delete Card Submit
  async function handleDeleteCard(id: string) {
    const res = await deleteCardAction(id);
    if (res.isOk) {
      setCards((prev) => prev.filter((c) => c.id !== id));
      toast.show("Tarjeta eliminada correctamente", "success");
    } else {
      toast.show(res.error.message || "Error al eliminar tarjeta", "error");
    }
  };

  function openEditModal(card: Card) {
    setEditingCard(card);
    setCardType(card.type);
    setNetwork(card.network);
    setLabel(card.label || '');
    setLastFour(card.lastFour || '');
    setLimit(String(card.limit / 100));
    setCurrentBalance(String(card.currentBalance / 100));
    setClosingDay(card.closingDay ? String(card.closingDay) : '');
    setDueDay(card.dueDay ? String(card.dueDay) : '');
    setAutoDebit(card.autoDebit);
  };

  return (
    <div className={styles.container}>
      <Header
        greeting="Tarjetas"
        subtitle="Visualiza y administra tus tarjetas de crédito y débito vinculadas."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setAccountId('');
              setCardType('debit');
              setNetwork('visa');
              setLabel('');
              setLastFour('');
              setLimit('');
              setCurrentBalance('');
              setClosingDay('');
              setDueDay('');
              setAutoDebit(false);
              setIsAddModalOpen(true);
            }}
            icon={<Icon name="plus" size={14} strokeWidth={2.5} />}
          >
            Nueva tarjeta
          </Button>
        }
      />

      <Toolbar
        search={{
          query: searchQuery,
          setQuery: setSearchQuery,
          placeholder: "Buscar por nombre, banco o red..."
        }}
        sort={{
          options: [
            { label: "Nombre", key: "label" },
            { label: "Tipo", key: "type" },
            { label: "Gasto / Saldo", key: "currentBalance" }
          ],
          config: sortConfig,
          setConfig: setSortConfig
        }}
      />

      {filteredData.length === 0 ? (
        <UICard className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Icon name="credit-card" size={48} strokeWidth={1} />
          </div>
          <h3>No se encontraron tarjetas</h3>
          <p>
            {searchQuery
              ? "Prueba con otra búsqueda."
              : "Comienza vinculando tu primera tarjeta de crédito o débito."}
          </p>
        </UICard>
      ) : (
        <div className={styles.grid}>
          {filteredData.map((card) => {
            const acc = getAccountInfo(card.accountId);
            const isCredit = card.type === 'credit';
            const networkClass = styles[card.network] || styles.other;
            const progressPercent = isCredit && card.limit > 0
              ? Math.min(Math.round((card.currentBalance / card.limit) * 100), 100)
              : 0;

            return (
              <div key={card.id} className={styles.cardContainer}>
                {/* Physical Virtual Card */}
                <div className={`${styles.virtualCard} ${networkClass}`}>
                  <div className={styles.glassOverlay} />
                  <div className={styles.cardTop}>
                    <div className={styles.bankName}>{acc.institution}</div>
                    <div className={styles.networkLogo}>{card.network.toUpperCase()}</div>
                  </div>
                  <div className={styles.chip} />
                  <div className={styles.cardNumber}>
                    •••• •••• •••• {card.lastFour || '0000'}
                  </div>
                  <div className={styles.cardInfo}>
                    <div className={styles.cardHolder}>
                      <span className={styles.infoLabel}>TITULAR</span>
                      <span className={styles.infoVal}>{card.label || 'Principal'}</span>
                    </div>
                    {isCredit && (
                      <div className={styles.closingInfo}>
                        <span className={styles.infoLabel}>VENCE</span>
                        <span className={styles.infoVal}>Día {card.dueDay || '—'}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Panel */}
                <UICard className={styles.cardDetails}>
                  <div className={styles.detailsHeader}>
                    <Badge variant={isCredit ? 'warning' : 'neutral'}>
                      {isCredit ? 'Crédito' : 'Débito'}
                    </Badge>
                    <span className={styles.accAlias}>{acc.name}</span>
                  </div>

                  <div className={styles.metrics}>
                    <div className={styles.metricRow}>
                      <span className={styles.metricLabel}>
                        {isCredit ? 'Gasto actual' : 'Saldo consumido'}
                      </span>
                      <span className={styles.metricValue}>
                        {formatCurrency(card.currentBalance / 100)}
                      </span>
                    </div>

                    {isCredit && (
                      <>
                        <div className={styles.metricRow}>
                          <span className={styles.metricLabel}>Límite total</span>
                          <span className={styles.metricValue}>
                            {formatCurrency(card.limit / 100)}
                          </span>
                        </div>
                        <div className={styles.progressContainer}>
                          <div className={styles.progressBar}>
                            <div
                              className={styles.progressFill}
                              style={{ width: `${progressPercent}%`, backgroundColor: progressPercent > 85 ? 'var(--color-danger)' : 'var(--color-primary)' }}
                            />
                          </div>
                          <span className={styles.progressPercent}>{progressPercent}%</span>
                        </div>

                        <div className={styles.creditDates}>
                          <div>
                            <span className={styles.dateLabel}>Cierre</span>
                            <span className={styles.dateVal}>Día {card.closingDay}</span>
                          </div>
                          <div>
                            <span className={styles.dateLabel}>Vence</span>
                            <span className={styles.dateVal}>Día {card.dueDay}</span>
                          </div>
                          {card.autoDebit && (
                            <div className={styles.autoDebitBadge}>
                              <Icon name="check-circle" size={12} strokeWidth={2.5} />
                              Débito auto
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  <div className={styles.cardActions}>
                    <Button
                      variant="outline"
                      onClick={() => openEditModal(card)}
                      icon={<Icon name="edit" size={12} />}
                      className={styles.editCardBtn}
                    >
                      Editar
                    </Button>
                    <DeleteButton onDelete={() => handleDeleteCard(card.id)} />
                  </div>
                </UICard>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Card Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nueva Tarjeta">
        <form onSubmit={handleAddCard} className={styles.form}>
          <FormSelect
            label="Cuenta bancaria asociada"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            required
            disabled={isPending}
          >
            <option value="">Selecciona una cuenta...</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>
                {a.institution} — {a.name} ({a.currency})
              </option>
            ))}
          </FormSelect>

          <div className={styles.row}>
            <FormSelect
              label="Tipo de Tarjeta"
              value={cardType}
              onChange={(e) => setCardType(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="debit">💳 Débito</option>
              <option value="credit">💳 Crédito</option>
            </FormSelect>

            <FormSelect
              label="Red / Franquicia"
              value={network}
              onChange={(e) => setNetwork(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="visa">Visa</option>
              <option value="mastercard">Mastercard</option>
              <option value="amex">Amex</option>
              <option value="other">Otra / Virtual</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Nombre de la tarjeta (Ej. Gold, Cashback)"
              type="text"
              placeholder="Ej. Visa Signature, Personal"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 2 }}
            />
            <FormInput
              label="Últimos 4 dígitos"
              type="text"
              placeholder="1234"
              maxLength={4}
              value={lastFour}
              onChange={(e) => setLastFour(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          {cardType === 'credit' && (
            <div className={styles.creditFormSection}>
              <div className={styles.row}>
                <FormInput
                  label="Límite de crédito"
                  type="number"
                  placeholder="Ej: 5000"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Consumo actual / Saldo"
                  type="number"
                  placeholder="Ej: 1200"
                  value={currentBalance}
                  onChange={(e) => setCurrentBalance(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
              </div>

              <div className={styles.row}>
                <FormInput
                  label="Día de cierre mensual"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Ej: 20"
                  value={closingDay}
                  onChange={(e) => setClosingDay(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Día de vencimiento"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Ej: 5"
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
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
                  Débito automático habilitado
                </label>
              </div>
            </div>
          )}

          <FormActions
            onCancel={() => setIsAddModalOpen(false)}
            submitting={isPending}
            submitLabel="Crear tarjeta"
          />
        </form>
      </Modal>

      {/* Edit Card Modal */}
      <Modal isOpen={!!editingCard} onClose={() => setEditingCard(null)} title="Editar Tarjeta">
        <form onSubmit={handleEditCard} className={styles.form}>
          <div className={styles.row}>
            <FormSelect
              label="Tipo de Tarjeta"
              value={cardType}
              onChange={(e) => setCardType(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="debit">Débito</option>
              <option value="credit">Crédito</option>
            </FormSelect>

            <FormSelect
              label="Red"
              value={network}
              onChange={(e) => setNetwork(e.target.value as any)}
              required
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="visa">Visa</option>
              <option value="mastercard">Mastercard</option>
              <option value="amex">Amex</option>
              <option value="other">Otra</option>
            </FormSelect>
          </div>

          <div className={styles.row}>
            <FormInput
              label="Nombre de la tarjeta"
              type="text"
              placeholder="Ej. Visa Signature"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 2 }}
            />
            <FormInput
              label="Últimos 4 dígitos"
              type="text"
              placeholder="1234"
              maxLength={4}
              value={lastFour}
              onChange={(e) => setLastFour(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          {cardType === 'credit' && (
            <div className={styles.creditFormSection}>
              <div className={styles.row}>
                <FormInput
                  label="Límite de crédito"
                  type="number"
                  placeholder="Ej: 5000"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Consumo actual"
                  type="number"
                  placeholder="Ej: 1200"
                  value={currentBalance}
                  onChange={(e) => setCurrentBalance(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
              </div>

              <div className={styles.row}>
                <FormInput
                  label="Día de cierre"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Ej: 20"
                  value={closingDay}
                  onChange={(e) => setClosingDay(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
                />
                <FormInput
                  label="Día de vencimiento"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Ej: 5"
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  disabled={isPending}
                  containerStyle={{ flex: 1 }}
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
                  Débito automático habilitado
                </label>
              </div>
            </div>
          )}

          <FormActions
            onCancel={() => setEditingCard(null)}
            submitting={isPending}
            submitLabel="Guardar cambios"
          />
        </form>
      </Modal>
    </div>
  );
}
