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
    month: "2-digit",
    year: "2-digit",
  });

}

export const formatDateTime = (date, format = 'DD MMM YYYY, HH:mm') => {
    if (!date) return 'Date/Heure non valide';
    return moment(date).format(format);
}