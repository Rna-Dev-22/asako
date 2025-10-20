import moment from "moment";

/**
 * Retourne le statut d'une date d'échéance (et si elle est terminée)
 * @param {string} dueDatetime - date d'échéance au format YYYY-MM-DD HH:mm:ss
 * @param {number|boolean} isDone - 1 ou true si la tâche est terminée
 * @returns {{status: string, badgeColor: string, label: string, className: string}}
 */
export const getDueDateStatus = (dueDatetime, isDone = false) => {
    if (!dueDatetime || !moment(dueDatetime, 'YYYY-MM-DD HH:mm:ss').isValid()) {
        return { status: "not-defined", badgeColor: "secondary", label: "", className: "no-date" };
    }

    if (isDone == 1 || isDone == true) {
        return { status: "done", badgeColor: "success", label: "Terminée", className: "is-complete" };
    }

    const dueDate = moment(dueDatetime);
    const now = moment();

    if (dueDate.isBefore(now)) {
        return { status: "late", badgeColor: "danger", label: "En retard", className: "is-overdue" };
    }

    const diffHours = dueDate.diff(now, "hours");

    if (diffHours <= 24) {
        return { status: "soon", badgeColor: "warning", label: "Bientôt", className: "is-due-soon" };
    }

    return { status: "normal", badgeColor: "info", label: "À venir", className: "is-due-normal" };
};
