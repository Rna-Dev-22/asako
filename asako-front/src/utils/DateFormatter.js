import moment from "moment";
import 'moment/locale/fr';

moment.locale('fr');

export const parseDate = (date, format = 'YYYY-MM-DD') => {
    return moment(date, format);   
}

export const formatDate = (date, format = 'l') => {
    if (!date) return 'Date non valide';
    return parseDate(date).format(format);
}

export const changeDateFormat = (date, finalFormat= 'l', initFormat = 'YYYY-MM-DD') => {
    const parsedDate = moment(date, initFormat);
    return parsedDate.format(finalFormat);
}

export function formatFrenchDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatShortDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  const day = d.getDate().toString().padStart(2, "0");
  const month = (d.getMonth() + 1).toString().padStart(2, "0");
  const year = d.getFullYear().toString().slice(0);
  return `${day}/${month}/${year}`;
}