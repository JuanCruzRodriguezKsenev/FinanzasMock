import React from 'react';
import styles from './Accounts.module.css';
import { Tabs } from '@/shared/ui/controls/Tabs/Tabs';
import { SearchInput } from '@/shared/ui/controls/SearchInput/SearchInput';

interface AccountsControlsProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
}

export function AccountsControls({
    activeTab,
    setActiveTab,
    searchTerm,
    setSearchTerm
}: AccountsControlsProps) {
    const tabs = [
        { key: 'all', label: 'Todas las cuentas' },
        { key: 'Cuenta bancaria', label: 'Cuentas bancarias' },
        { key: 'Tarjeta de crédito', label: 'Tarjetas de crédito' },
        { key: 'Inversión', label: 'Inversiones' },
        { key: 'Otros', label: 'Otros' }
    ];

    return (
        <div className={styles.controlsBar}>
            <Tabs 
                tabs={tabs} 
                activeTab={activeTab} 
                onChange={setActiveTab} 
            />
            <div className={styles.actions}>
                <SearchInput
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Buscar cuenta..."
                />
                <button className={`btn btn-secondary ${styles.filterBtn}`}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="4" x2="20" y1="6" y2="6"/><line x1="8" x2="16" y1="12" y2="12"/><line x1="12" x2="12" y1="18" y2="18"/></svg>
                     Filtros
                </button>
            </div>
        </div>
    );
}

