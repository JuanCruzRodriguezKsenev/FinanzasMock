import React from 'react';

interface BankLogoProps {
    bank: string; // Identifier like BBVA, Visa, Ahorro, SANT, BANO, TC_B, TC_S, GBM+, GBM_U
    size?: number;
    className?: string;
}

export function BankLogo({ bank, size = 18, className = '' }: BankLogoProps) {
    const b = (bank || '').trim();
    
    // BBVA text logo
    if (b === 'BBVA') {
        return (
            <span 
                className={className} 
                style={{ color: 'white', fontSize: `${Math.round(size * 0.55)}px`, fontWeight: 800 }}
            >
                BBVA
            </span>
        );
    }
    
    // Credit card / Visa / TC_B
    if (b === 'Visa' || b === 'TC_B') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
            </svg>
        );
    }

    // Ahorro / Piggy / Dollar
    if (b === 'Ahorro') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
        );
    }

    // Santander / SANT
    if (b === 'SANT') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
        );
    }

    // Banorte / BANO
    if (b === 'BANO') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>
            </svg>
        );
    }

    // Mastercard / TC_S
    if (b === 'TC_S') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>
            </svg>
        );
    }

    // GBM+ / Line chart
    if (b === 'GBM+') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
            </svg>
        );
    }

    if (b === 'GBM_U') {
        return (
            <span 
                className={className} 
                style={{ color: 'white', fontSize: `${Math.round(size * 0.55)}px`, fontWeight: 800 }}
            >
                GBM
            </span>
        );
    }

    // Default trend line / other
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className={className}>
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        </svg>
    );
}
