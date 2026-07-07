export interface BankStyle {
    bankLogoBg: string;
    bankLogoContent: string;
}

export function getBankStyle(institution: string, type: string, currency?: string): BankStyle {
    let bankLogoBg = '#475569'; // default slate
    let bankLogoContent = institution.substring(0, 4).toUpperCase();

    const instLower = institution.toLowerCase();
    if (instLower.includes('bbva')) {
        bankLogoBg = '#004481';
        bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_B' : 'BBVA';
    } else if (instLower.includes('santander')) {
        bankLogoBg = type === 'Tarjeta de crédito' ? '#eb5757' : '#1a1a1a';
        bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_S' : 'SANT';
    } else if (instLower.includes('banorte')) {
        bankLogoBg = '#e63946';
        bankLogoContent = 'BANO';
    } else if (instLower.includes('gbm')) {
        bankLogoBg = currency === 'USD' ? '#2d2d2d' : '#1db954';
        bankLogoContent = currency === 'USD' ? 'GBM_U' : 'GBM+';
    } else if (type === 'Tarjeta de crédito') {
        bankLogoBg = '#334155';
        bankLogoContent = 'TC_B';
    }
    
    return { bankLogoBg, bankLogoContent };
}
