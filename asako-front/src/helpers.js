/**
 * Affiche "ce mois-ci" si le mois/année sélectionnés sont courants,
 * sinon affiche "juillet 2025", "juin 2024", etc.
 */
export function renderMoisAnnee(selectedMonth, selectedYear) {
  const now = new Date();
  const isCurrent =
    Number(selectedMonth) === now.getMonth() + 1 &&
    Number(selectedYear) === now.getFullYear();

  if (isCurrent) return "ce mois-ci";
  return new Date(selectedYear, selectedMonth - 1).toLocaleString('fr', { month: 'long', year: 'numeric' });
}

export function capitalizeFirst(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
