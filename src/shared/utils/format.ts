export function formatCurrency(value: number, minimumFractionDigits: number = 2): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits,
        maximumFractionDigits: minimumFractionDigits
    }).format(value);
}
