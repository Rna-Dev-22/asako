/**
 * Formate un numéro de téléphone malgache pendant la saisie.
 * le format local (XXX YY ZZZ ZZ).
 * @param {string} value - La valeur non formatée du champ de saisie.
 * @returns {string} - Le numéro formaté.
 */
export const formatPhoneNumberMGA = (value) => {
    let cleaned = value.replace(/[^\d]/g, '');

    if (!cleaned) return '';
    // =========================================================================
    // Format local (0XX YY ZZZ ZZ)
    // Si on traite comme local (10 chiffres attendus)
    // =========================================================================
    
    let digitsOnly = cleaned.replace(/[^\d]/g, ''); 
    digitsOnly = digitsOnly.substring(0, 10);

    let formatted = '';

    if (digitsOnly.length > 0) formatted += digitsOnly.substring(0, 3);

    if (digitsOnly.length > 3) formatted += ' ' + digitsOnly.substring(3, 5);
    
    if (digitsOnly.length > 5) formatted += ' ' + digitsOnly.substring(5, 8);
    
    if (digitsOnly.length > 8) formatted += ' ' + digitsOnly.substring(8, 10);
    
    return formatted;
};