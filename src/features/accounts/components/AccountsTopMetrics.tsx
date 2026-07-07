import React from 'react';
import { SaldoTotalCard } from './SaldoTotalCard';
import { MetricCard } from '@/shared/ui/MetricCard/MetricCard';
import { AccountData } from './AccountsTable';
import styles from '../styles/Accounts.module.css';

interface AccountsTopMetricsProps {
    accounts: AccountData[];
    saldoTrend: number[];
}

export const AccountsTopMetrics: React.FC<AccountsTopMetricsProps> = ({ accounts, saldoTrend }) => {
    // 1. Bancarias
    const bankAccounts = accounts.filter(a => a.type === 'Cuenta bancaria');
    const bankBalance = bankAccounts.reduce((sum, a) => sum + a.balance, 0);
    const bankCount = bankAccounts.length;

    // 2. Tarjetas de crédito
    const cardAccounts = accounts.filter(a => a.type === 'Tarjeta de crédito');
    const cardBalance = cardAccounts.reduce((sum, a) => sum + a.balance, 0);
    const cardCount = cardAccounts.length;

    // 3. Inversiones
    const investmentAccounts = accounts.filter(a => a.type === 'Inversión');
    const investmentBalance = investmentAccounts.reduce((sum, a) => sum + a.balance, 0);
    const investmentCount = investmentAccounts.length;

    // 4. Otros
    const otherAccounts = accounts.filter(
        a => a.type !== 'Cuenta bancaria' && a.type !== 'Tarjeta de crédito' && a.type !== 'Inversión'
    );
    const otherBalance = otherAccounts.reduce((sum, a) => sum + a.balance, 0);
    const otherCount = otherAccounts.length;

    // 5. Saldo total calculated dynamically
    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

    const formatVal = (val: number) => {
        return val < 0 
            ? `-$${Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
            : `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className={styles.topGrid}>
            <SaldoTotalCard saldoTotal={totalBalance} saldoTrend={saldoTrend} />
            <div className={styles.subMetricsGrid}>
                <MetricCard 
                    label="Cuentas bancarias"
                    value={formatVal(bankBalance)}
                    count={`${bankCount} ${bankCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="2" x2="22" y1="12" y2="12"/><path d="M6 12V7a6 6 0 0 1 12 0v5"/><rect x="2" y="12" width="20" height="8" rx="2"/></svg>}
                />
                <MetricCard 
                    label="Tarjetas de crédito"
                    value={formatVal(cardBalance)}
                    count={`${cardCount} ${cardCount === 1 ? 'cuenta' : 'cuentas'}`}
                    isDanger={cardBalance < 0}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>}
                />
                <MetricCard 
                    label="Inversiones"
                    value={formatVal(investmentBalance)}
                    count={`${investmentCount} ${investmentCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="14" width="3" height="6" rx="1"/><rect x="9" y="9" width="3" height="11" rx="1"/><rect x="15" y="4" width="3" height="16" rx="1"/></svg>}
                />
                <MetricCard 
                    label="Otros"
                    value={formatVal(otherBalance)}
                    count={`${otherCount} ${otherCount === 1 ? 'cuenta' : 'cuentas'}`}
                    icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>}
                />
            </div>
        </div>
    );
};
