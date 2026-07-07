import React from 'react';
import styles from '../styles/Accounts.module.css';

interface AccountsControlsProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
}

export const AccountsControls: React.FC<AccountsControlsProps> = ({
    activeTab,
    setActiveTab,
    searchTerm,
    setSearchTerm
}) => {
    const tabs = [
        { key: 'all', label: 'Todas las cuentas' },
        { key: 'Cuenta bancaria', label: 'Cuentas bancarias' },
        { key: 'Tarjeta de crédito', label: 'Tarjetas de crédito' },
        { key: 'Inversión', label: 'Inversiones' },
        { key: 'Otros', label: 'Otros' }
    ];

    return (
        <div className={styles.controlsBar}>
            <div className={styles.tabsGroup}>
                {tabs.map(tab => (
                    <div 
                        key={tab.key}
                        className={`${styles.tabItem} ${activeTab === tab.key ? styles.tabItemActive : ''}`}
                        onClick={() => setActiveTab(tab.key)}
                        style={{ cursor: 'pointer' }}
                    >
                        {tab.label}
                    </div>
                ))}
            </div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
                    <input 
                        type="text" 
                        className={styles.searchInput} 
                        placeholder="Buscar cuenta..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="btn btn-secondary" style={{padding: '0.5rem 0.85rem', fontSize:'var(--fs-xs)', gap: '0.4rem'}}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="4" x2="20" y1="6" y2="6"/><line x1="8" x2="16" y1="12" y2="12"/><line x1="12" x2="12" y1="18" y2="18"/></svg>
                    Filtros
                </button>
            </div>
        </div>
    );
};
