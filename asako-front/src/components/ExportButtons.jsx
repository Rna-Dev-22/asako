import React, { useState } from "react";
import { Button } from "react-bootstrap";
import CashMovementExportModal from "./projects/cashing/CashMovementExportModal";
import "../assets/css/projects/cashing/cash-movement-page.scss";
/**
 * Composant pour le bouton d'export qui ouvre un modal
 * 
 * @param {string} type - Type d'export : "movements" ou "registers"
 * @param {object} availableFilters - Filtres disponibles (optionnel)
 */
const ExportButtons = ({ type = "movements", availableFilters = {} }) => {
    const [showModal, setShowModal] = useState(false);

    return (
        <>
            <Button 
                variant="asako-btn asako-btn-primary"
                className="btn-export"
                onClick={() => setShowModal(true)}
            >
                <i className="bi bi-file-earmark-arrow-down-fill me-2"></i>
                Exporter
            </Button>

            <CashMovementExportModal
                show={showModal}
                onHide={() => setShowModal(false)}
                type={type}
                availableFilters={availableFilters}
            />
        </>
    );
};

export default ExportButtons;