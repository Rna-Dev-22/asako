export function formatMgaFloat (number) {
    const data = Number(number) || 0;

    const formattedPrice = data
        .toFixed(2)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ' ') 
        .replace(/,/g, '.'); 

    return `${formattedPrice}`;
}