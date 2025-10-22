import React from "react";
import CustomAlertModal from "components/CustomAlertModal";

export default function PriceAlertModal({ show, onConfirm, onCancel }) {
    const message = `
    Le prix d’achat est supérieur au prix de vente.
    Êtes-vous sûr de vouloir continuer ?
    `;
    return (
        <CustomAlertModal
            show={show}
            onConfirm={onConfirm}
            onCancel={onCancel}
            title="Avertissement sur les informations"
            message={message}
            confirmText="Continuer"
            cancelText="Annuler"
        />
    );
}
