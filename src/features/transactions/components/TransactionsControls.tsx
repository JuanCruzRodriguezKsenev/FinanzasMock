import React from 'react';
import styles from '../styles/Transactions.module.css';

interface TransactionsControlsProps {
    searchTerm: string;
    setSearchTerm: (val: string) => void;
    selectedAccount: string;
    setSelectedAccount: (val: string) => void;
    selectedCategory: string;
    setSelectedCategory: (val: string) => void;
    selectedType: string;
    setSelectedType: (val: string) => void;
    accountsList: string[];
    categoriesList: string[];
    onClear: () => void;
}

export const TransactionsControls: React.FC<TransactionsControlsProps> = ({
    searchTerm,
    setSearchTerm,
    selectedAccount,
    setSelectedAccount,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType,
    accountsList,
    categoriesList,
    onClear
}) => {
    return (
        <div className={styles.filtersBar}>
            <div className={styles.filtersLeft}>
                <div className={styles.searchContainer}>
                    <svg className={styles.searchIconInside} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8"/>
                        <line x1="21" x2="16.65" y1="21" y2="16.65"/>
                    </svg>
                    <input 
                        type="text" 
                        className={styles.searchField} 
                        placeholder="Buscar transacción..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className={styles.filterSelectWrapper}>
                    <select 
                        className={styles.filterSelect} 
                        value={selectedAccount}
                        onChange={(e) => setSelectedAccount(e.target.value)}
                    >
                        <option value="">Todas las cuentas</option>
                        {accountsList.map(accName => (
                            <option key={accName} value={accName}>{accName}</option>
                        ))}
                    </select>
                    <svg className={styles.selectChevron} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>

                <div className={styles.filterSelectWrapper}>
                    <select 
                        className={styles.filterSelect} 
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        <option value="">Todas las categorías</option>
                        {categoriesList.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    <svg className={styles.selectChevron} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>

                <div className={styles.filterSelectWrapper}>
                    <select 
                        className={styles.filterSelect} 
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                    >
                        <option value="">Tipo: Todos</option>
                        <option value="income">Ingreso</option>
                        <option value="expense">Gasto</option>
                        <option value="transfer">Transferencia</option>
                    </select>
                    <svg className={styles.selectChevron} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>
            </div>

            <div className={styles.filtersRight}>
                <button className={styles.btnMasFiltros}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="4" x2="20" y1="6" y2="6"/>
                        <line x1="8" x2="16" y1="12" y2="12"/>
                        <line x1="12" x2="12" y1="18" y2="18"/>
                    </svg>
                    Más filtros
                </button>
                <span className={styles.clearLink} onClick={onClear}>Limpiar</span>
            </div>
        </div>
    );
};

