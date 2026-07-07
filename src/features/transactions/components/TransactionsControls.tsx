import React from 'react';
import { SearchInput } from '@/shared/ui/controls/SearchInput/SearchInput';
import { SelectFilter } from '@/shared/ui/controls/SelectFilter/SelectFilter';
import { Icon } from '@/shared/ui/display/Icon/Icon';
import styles from './Transactions.module.css';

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

export function TransactionsControls({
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
}: TransactionsControlsProps) {
    const accountOptions = [
        { value: '', label: 'Todas las cuentas' },
        ...accountsList.map(acc => ({ value: acc, label: acc }))
    ];

    const categoryOptions = [
        { value: '', label: 'Todas las categorías' },
        ...categoriesList.map(cat => ({ value: cat, label: cat }))
    ];

    const typeOptions = [
        { value: '', label: 'Tipo: Todos' },
        { value: 'income', label: 'Ingreso' },
        { value: 'expense', label: 'Gasto' },
        { value: 'transfer', label: 'Transferencia' }
    ];

    return (
        <div className={styles.filtersBar}>
            <div className={styles.filtersLeft}>
                <SearchInput 
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Buscar transacción..."
                />
                
                <SelectFilter 
                    value={selectedAccount}
                    onChange={setSelectedAccount}
                    options={accountOptions}
                />

                <SelectFilter 
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    options={categoryOptions}
                />

                <SelectFilter 
                    value={selectedType}
                    onChange={setSelectedType}
                    options={typeOptions}
                />
            </div>

            <div className={styles.filtersRight}>
                <button className={styles.btnMasFiltros} type="button">
                    <Icon name="filter" size={13} strokeWidth={2.5} className={styles.filterIcon} />
                    Más filtros
                </button>
                <span className={styles.clearLink} onClick={onClear}>Limpiar</span>
            </div>
        </div>
    );
}


