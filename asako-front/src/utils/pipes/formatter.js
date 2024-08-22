export const formatDate = (date) => {
    const [year, month, day] = date.split('-');
    const shortYear = year.slice(-2);
    return `${day}/${month}/${shortYear}`;
}