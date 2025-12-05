import React, { useState } from "react";
import { Dropdown, ButtonGroup, Button } from "react-bootstrap";
import exportService from "services/exportService";
import { useParams } from "react-router-dom";
import "../assets/css/projects/cashing/cash-movement-page.scss";

/**
 * Composant pour les boutons d'export PDF/Excel
 * 
 * @param {string} type - Type d'export : "movements" ou "registers"
 * @param {object} filters - Filtres à appliquer (optionnel)
 */
const ExportButtons = ({ type = "movements", filters = {} }) => {
    const { projectId } = useParams(); // Récupère le projectId depuis l'URL
    const [loading, setLoading] = useState(false); // État de chargement

    /**
     * Gère l'export selon le format choisi
     */
    const handleExport = async (format) => {
        setLoading(true); // Affiche le chargement
        
        try {
            // Selon le type et le format, on appelle la bonne méthode
            if (type === "movements") {
                if (format === "pdf") {
                    await exportService.exportMovementsPdf(projectId, filters);
                } else {
                    await exportService.exportMovementsExcel(projectId, filters);
                }
            } else if (type === "registers") {
                if (format === "pdf") {
                    await exportService.exportRegistersPdf(projectId);
                } else {
                    await exportService.exportRegistersExcel(projectId);
                }
            }
        } catch (error) {
            console.error("Erreur lors de l'export:", error);
            alert("Une erreur est survenue lors de l'export");
        } finally {
            setLoading(false); // Cache le chargement
        }
    };

    return (
        <Dropdown as={ButtonGroup}>
            {/* Bouton principal : Export en PDF par défaut */}
            <Button 
                variant="asako-btn asako-btn-primary"
                disabled={loading}
                className="btn-filtre"
                onClick={() => handleExport("pdf")}
            >
                <i className="bi bi-file-earmark-pdf me-2"></i>
                {loading ? "Export en cours..." : "Exporter"}
            </Button>

            {/* Bouton dropdown pour choisir le format */}
            <Dropdown.Toggle 
                split 
                variant="asako-btn asako-btn-primary"
                className="btn-filtre" 
                id="dropdown-split-basic" 
                disabled={loading}
            />

            {/* Menu déroulant avec les options */}
            <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleExport("pdf")}>
                    <i className="bi bi-file-earmark-pdf me-2"></i>
                    Exporter en PDF
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleExport("excel")}>
                    <i className="bi bi-file-earmark-excel me-2"></i>
                    Exporter en Excel
                </Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default ExportButtons;