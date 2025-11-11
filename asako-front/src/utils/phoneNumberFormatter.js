/**
 * Formate un numéro de téléphone malgache pendant la saisie.
 * Gère le format international (+261 XX YYY ZZ) et le format local (XXX YY ZZZ ZZ).
 * @param {string} value - La valeur non formatée du champ de saisie.
 * @returns {string} - Le numéro formaté.
 */
export const formatPhoneNumberMGA = (value) => {
    let cleaned = value.replace(/[^\d+]/g, '');

    if (!cleaned) return '';
    // =========================================================================
    // CAS 1: Format international (+261 XX YYY ZZ)
    // =========================================================================
    if (cleaned.startsWith('+261')) {
        let formatted = '+261';
        let digits = cleaned.substring(4).replace(/[^\d]/g, '');
        digits = digits.substring(0, 7);

        if (digits.length > 0) formatted += ' ' + digits.substring(0, 2);
        
        if (digits.length > 2) formatted += ' ' + digits.substring(2, 5);
        
        if (digits.length > 5) formatted += ' ' + digits.substring(5, 7);
        
        return formatted;
    }
    
    // =========================================================================
    // CAS 2: Format local (0XX YY ZZZ ZZ)
    // Si ce n'est pas international, on traite comme local (10 chiffres attendus)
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