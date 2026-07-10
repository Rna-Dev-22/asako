export const formatNumber = (value) => {
    const num = Number(value);
    if (isNaN(num)) return '0';
    const abs = Math.abs(num);
    if (abs >= 1_000_000_000) {
        return new Intl.NumberFormat('fr-FR', {
            notation: 'compact',
            compactDisplay: 'short',
            maximumFractionDigits: 1
        }).format(num);
    }
    return num.toLocaleString('fr-FR');
};