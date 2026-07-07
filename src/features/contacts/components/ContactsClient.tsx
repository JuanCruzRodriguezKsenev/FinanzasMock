"use client";

import React, { useState, useTransition } from 'react';
import styles from './Contacts.module.css';
import { Card } from '@/shared/ui/display/Card/Card';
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

import {
  createContactAction,
  updateContactAction,
  deleteContactAction,
  addContactMethodAction
} from '../actions';
import type { Contact, ContactMethod } from '@/shared/services/types';

interface ContactsClientProps {
  initialContacts: Contact[];
}

export default function ContactsClient({ initialContacts }: ContactsClientProps) {
  const toast = useToast();
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [isPending, startTransition] = useTransition();

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [addingMethodContact, setAddingMethodContact] = useState<Contact | null>(null);

  // Form States - Contact
  const [name, setName] = useState('');
  const [alias, setAlias] = useState('');
  const [email, setEmail] = useState('');
  const [initialMethodType, setInitialMethodType] = useState('');
  const [initialMethodValue, setInitialMethodValue] = useState('');

  // Form States - Contact Method
  const [methodType, setMethodType] = useState('CBU');
  const [methodValue, setMethodValue] = useState('');
  const [methodLabel, setMethodLabel] = useState('');

  // Filters using useDataFilters
  const {
    filteredData,
    searchQuery,
    setSearchQuery,
    sortConfig,
    setSortConfig,
  } = useDataFilters(contacts);

  // Add Contact Form Submit
  const handleAddContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('alias', alias.trim());
    formData.append('email', email.trim());
    formData.append('initialMethodType', initialMethodType);
    formData.append('initialMethodValue', initialMethodValue.trim());

    startTransition(async () => {
      const res = await createContactAction(null, formData);
      if (res.isOk) {
        // Optimistic / Local update
        const newContact: Contact = {
          ...res.value,
          methods: res.value.methods || []
        };
        if (initialMethodType && initialMethodValue) {
          newContact.methods = [
            ...(newContact.methods || []),
            {
              id: Math.random().toString(),
              contactId: newContact.id,
              type: initialMethodType,
              value: initialMethodValue.trim(),
              isDefault: true,
              isActive: true,
              createdAt: new Date().toISOString()
            }
          ];
        }

        setContacts((prev) => [newContact, ...prev]);
        setIsAddModalOpen(false);
        // Reset form
        setName('');
        setAlias('');
        setEmail('');
        setInitialMethodType('');
        setInitialMethodValue('');
        toast.show("¡Contacto guardado correctamente!", "success");
      } else {
        toast.show(res.error.message || "Error al crear contacto", "error");
      }
    });
  };

  // Edit Contact Form Submit
  const handleEditContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingContact || !name.trim()) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('alias', alias.trim());
    formData.append('email', email.trim());

    startTransition(async () => {
      const res = await updateContactAction(editingContact.id, null, formData);
      if (res.isOk) {
        setContacts((prev) =>
          prev.map((c) => (c.id === editingContact.id ? { ...c, ...res.value } : c))
        );
        setEditingContact(null);
        toast.show("Contacto actualizado correctamente", "success");
      } else {
        toast.show(res.error.message || "Error al actualizar contacto", "error");
      }
    });
  };

  // Delete Contact Submit
  const handleDeleteContact = async (id: string) => {
    const res = await deleteContactAction(id);
    if (res.isOk) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
      toast.show("Contacto eliminado", "success");
    } else {
      toast.show(res.error.message || "Error al eliminar contacto", "error");
    }
  };

  // Add Contact Method Submit
  const handleAddMethod = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!addingMethodContact || !methodValue.trim()) return;

    const formData = new FormData();
    formData.append('contactId', addingMethodContact.id);
    formData.append('type', methodType);
    formData.append('value', methodValue.trim());
    formData.append('label', methodLabel.trim());

    startTransition(async () => {
      const res = await addContactMethodAction(null, formData);
      if (res.isOk) {
        setContacts((prev) =>
          prev.map((c) => {
            if (c.id === addingMethodContact.id) {
              return {
                ...c,
                methods: [...(c.methods || []), res.value]
              };
            }
            return c;
          })
        );
        setAddingMethodContact(null);
        setMethodValue('');
        setMethodLabel('');
        toast.show("CBU/Alias vinculado al contacto", "success");
      } else {
        toast.show(res.error.message || "Error al vincular cuenta", "error");
      }
    });
  };

  const openEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setName(contact.name);
    setAlias(contact.alias || '');
    setEmail(contact.email || '');
  };

  // Get Initials for Avatar
  const getInitials = (fullName: string) => {
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return fullName.slice(0, 2).toUpperCase();
  };

  // Get Avatar background color hash
  const getAvatarColor = (name: string) => {
    const colors = [
      'var(--color-primary)',
      '#10b981', // green
      '#8b5cf6', // purple
      '#f59e0b', // orange
      '#f43f5e', // pink
      '#06b6d4'  // cyan
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className={styles.container}>
      <Header
        greeting="Contactos"
        subtitle="Administra los destinatarios frecuentes para transferencias."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setName('');
              setAlias('');
              setEmail('');
              setInitialMethodType('');
              setInitialMethodValue('');
              setIsAddModalOpen(true);
            }}
            icon={<Icon name="plus" size={14} strokeWidth={2.5} />}
          >
            Nuevo contacto
          </Button>
        }
      />

      <Toolbar
        search={{
          query: searchQuery,
          setQuery: setSearchQuery,
          placeholder: "Buscar por nombre, alias o email..."
        }}
        sort={{
          options: [
            { label: "Nombre", key: "name" },
            { label: "Fecha creación", key: "createdAt" }
          ],
          config: sortConfig,
          setConfig: setSortConfig
        }}
      />

      {filteredData.length === 0 ? (
        <Card className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Icon name="user" size={48} strokeWidth={1} />
          </div>
          <h3>No se encontraron contactos</h3>
          <p>
            {searchQuery
              ? "Prueba buscando con otro término."
              : "Comienza agregando tu primer contacto para realizar transferencias rápidas."}
          </p>
        </Card>
      ) : (
        <div className={styles.grid}>
          {filteredData.map((contact) => (
            <Card key={contact.id} className={styles.contactCard}>
              <div className={styles.cardHeader}>
                <div
                  className={styles.avatar}
                  style={{ backgroundColor: getAvatarColor(contact.name) }}
                >
                  {getInitials(contact.name)}
                </div>
                <div className={styles.meta}>
                  <h3 className={styles.name}>{contact.name}</h3>
                  {contact.alias && <span className={styles.alias}>@{contact.alias}</span>}
                  {contact.email && <span className={styles.email}>{contact.email}</span>}
                </div>
              </div>

              <div className={styles.methods}>
                <div className={styles.methodsHeader}>
                  <h4>Cuentas vinculadas</h4>
                  <button
                    className={styles.addMethodBtn}
                    onClick={() => {
                      setAddingMethodContact(contact);
                      setMethodType('CBU');
                      setMethodValue('');
                      setMethodLabel('');
                    }}
                    title="Vincular nueva cuenta"
                  >
                    <Icon name="plus" size={12} strokeWidth={2.5} />
                    Vincular
                  </button>
                </div>

                {contact.methods && contact.methods.length > 0 ? (
                  <div className={styles.methodsList}>
                    {contact.methods.map((m) => (
                      <div key={m.id} className={styles.methodRow}>
                        <Badge variant="primary" className={styles.methodBadge}>
                          {m.type}
                        </Badge>
                        <div className={styles.methodInfo}>
                          <span className={styles.methodValue}>{m.value}</span>
                          {m.label && <span className={styles.methodLabel}>{m.label}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.noMethods}>Sin cuentas vinculadas aún.</p>
                )}
              </div>

              <div className={styles.actions}>
                <Button
                  variant="outline"
                  onClick={() => openEditModal(contact)}
                  icon={<Icon name="edit" size={12} />}
                  style={{ padding: "0.25rem 0.75rem", fontSize: "0.8rem" }}
                >
                  Editar
                </Button>
                <DeleteButton onDelete={() => handleDeleteContact(contact.id)} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Contact Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Nuevo Contacto">
        <form onSubmit={handleAddContact} className={styles.form}>
          <FormInput
            label="Nombre Completo"
            type="text"
            placeholder="Ej. Juan Pérez"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />
          <div className={styles.row}>
            <FormInput
              label="Alias / Apodo"
              type="text"
              placeholder="Ej. juan.perez"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Email"
              type="email"
              placeholder="juan@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          <div className={styles.sectionDivider}>CBU/Alias del contacto (Opcional)</div>
          <div className={styles.row}>
            <FormSelect
              label="Tipo de Cuenta"
              value={initialMethodType}
              onChange={(e) => setInitialMethodType(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            >
              <option value="">Ninguno</option>
              <option value="CBU">CBU</option>
              <option value="CVU">CVU</option>
              <option value="Alias">Alias</option>
              <option value="WalletAddress">Wallet</option>
            </FormSelect>
            <FormInput
              label="Valor de la cuenta"
              type="text"
              placeholder="CBU, CVU o Alias de destino"
              value={initialMethodValue}
              onChange={(e) => setInitialMethodValue(e.target.value)}
              disabled={isPending || !initialMethodType}
              containerStyle={{ flex: 2 }}
            />
          </div>

          <FormActions
            onCancel={() => setIsAddModalOpen(false)}
            submitting={isPending}
            submitLabel="Guardar contacto"
          />
        </form>
      </Modal>

      {/* Edit Contact Modal */}
      <Modal isOpen={!!editingContact} onClose={() => setEditingContact(null)} title="Editar Contacto">
        <form onSubmit={handleEditContact} className={styles.form}>
          <FormInput
            label="Nombre Completo"
            type="text"
            placeholder="Ej. Juan Pérez"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
          />
          <div className={styles.row}>
            <FormInput
              label="Alias / Apodo"
              type="text"
              placeholder="Ej. juan.perez"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Email"
              type="email"
              placeholder="juan@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isPending}
              containerStyle={{ flex: 1 }}
            />
          </div>

          <FormActions
            onCancel={() => setEditingContact(null)}
            submitting={isPending}
            submitLabel="Guardar cambios"
          />
        </form>
      </Modal>

      {/* Add Contact Method Modal */}
      <Modal isOpen={!!addingMethodContact} onClose={() => setAddingMethodContact(null)} title="Vincular Cuenta">
        {addingMethodContact && (
          <form onSubmit={handleAddMethod} className={styles.form}>
            <p className={styles.modalSub}>
              Vincula un nuevo CBU, CVU o Alias para transferir a <strong>{addingMethodContact.name}</strong>.
            </p>
            <div className={styles.row}>
              <FormSelect
                label="Tipo"
                value={methodType}
                onChange={(e) => setMethodType(e.target.value)}
                disabled={isPending}
                containerStyle={{ flex: 1 }}
              >
                <option value="CBU">CBU</option>
                <option value="CVU">CVU</option>
                <option value="Alias">Alias</option>
                <option value="WalletAddress">Wallet</option>
              </FormSelect>
              <FormInput
                label="Identificador"
                type="text"
                placeholder="Ej. CBU o Alias"
                value={methodValue}
                onChange={(e) => setMethodValue(e.target.value)}
                required
                disabled={isPending}
                containerStyle={{ flex: 2 }}
              />
            </div>
            <FormInput
              label="Etiqueta (Opcional)"
              type="text"
              placeholder="Ej. Banco Galicia, Mercado Pago"
              value={methodLabel}
              onChange={(e) => setMethodLabel(e.target.value)}
              disabled={isPending}
            />

            <FormActions
              onCancel={() => setAddingMethodContact(null)}
              submitting={isPending}
              submitLabel="Vincular cuenta"
            />
          </form>
        )}
      </Modal>
    </div>
  );
}
