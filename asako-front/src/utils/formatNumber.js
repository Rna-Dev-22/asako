export const formatNumber = (value) => {
    const abs = Math.abs(value);
    if (abs >= 1_000_000_000) {
        return new Intl.NumberFormat('fr-FR', {
            notation: 'compact',
            compactDisplay: 'short',
            maximumFractionDigits: 1
        }).format(value);
    }
    return value.toLocaleString('fr-FR');
};