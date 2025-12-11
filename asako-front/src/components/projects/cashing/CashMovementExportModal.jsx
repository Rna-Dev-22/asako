import React, { useState } from "react";
import { Modal, Button, Form, Row, Col, Alert } from "react-bootstrap";
import exportService from "services/exportService";
import { useParams } from "react-router-dom";
import "../../../assets/css/projects/cashing/cash-movement-exportModal.scss";

/**
 * Modal pour l'export avec options de filtrage
 * 
 * @param {boolean} show - État d'affichage du modal
 * @param {function} onHide - Fonction pour fermer le modal
 * @param {string} type - Type d'export : "movements" ou "registers"
 * @param {object} availableFilters - Filtres disponibles (caisses, membres, types, etc.)
 */
const ExportModal = ({ show, onHide, type = "movements", availableFilters = {} }) => {
    const { projectId } = useParams();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // État des filtres
    const [exportFilters, setExportFilters] = useState({
        start_date: '',
        end_date: '',
        export_all: true // Par défaut, exporter tout
    });

    // Format d'export sélectionné
    const [exportFormat, setExportFormat] = useState('pdf');

    /**
     * Gère le changement des champs du formulaire
     */
    const handleFilterChange = (e) => {
        const { name, value, type: inputType, checked } = e.target;

        setExportFilters(prev => ({
            ...prev,
            [name]: inputType === 'checkbox' ? checked : value
        }));
    };

    /**
     * Valide les dates
     */
    const validateDates = () => {
        if (!exportFilters.export_all) {
            if (!exportFilters.start_date || !exportFilters.end_date) {
                setError("Veuillez sélectionner une date de début et une date de fin");
                return false;
            }

            if (new Date(exportFilters.start_date) > new Date(exportFilters.end_date)) {
                setError("La date de début doit être antérieure à la date de fin");
                return false;
            }
        }

        setError(null);
        return true;
    };

    /**
     * Lance l'export
     */
    const handleExport = async () => {
        if (!validateDates()) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Préparer les filtres à envoyer
            const filtersToSend = { ...exportFilters };

            // Si "Exporter tout" est coché, ne pas envoyer de filtres de dates
            if (exportFilters.export_all) {
                delete filtersToSend.start_date;
                delete filtersToSend.end_date;
            }

            // Supprimer les filtres vides
            Object.keys(filtersToSend).forEach(key => {
                if (filtersToSend[key] === '' || filtersToSend[key] === null) {
                    delete filtersToSend[key];
                }
            });

            delete filtersToSend.export_all;

            // Appeler le service d'export approprié
            if (type === "movements") {
                if (exportFormat === "pdf") {
                    await exportService.exportMovementsPdf(projectId, filtersToSend);
                } else {
                    await exportService.exportMovementsExcel(projectId, filtersToSend);
                }
            } else if (type === "registers") {
                if (exportFormat === "pdf") {
                    await exportService.exportRegistersPdf(projectId, filtersToSend);
                } else {
                    await exportService.exportRegistersExcel(projectId, filtersToSend);
                }
            }

            // Fermer le modal après succès
            onHide();

            // Réinitialiser les filtres
            setExportFilters({
                start_date: '',
                end_date: '',
                export_all: true
            });

        } catch (error) {
            console.error("Erreur lors de l'export:", error);
            // Modifier la ligne suivante pour un message plus générique si l'erreur n'a pas de statut
            const errorMessage = error.response ? error.response.data.message : "Une erreur de connexion ou de serveur est survenue. Vérifiez les logs (CORS/Erreur 500).";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show}
            onHide={onHide}
            size="lg"
            centered>
            <Modal.Header>
                <Modal.Title>
                    <i className="bi bi-file-earmark-arrow-down me-2 mr-2"></i>
                    Exporter {type === "movements" ? "les mouvements" : "les caisses"}
                </Modal.Title>
                <i className="bi bi-x-lg" onClick={onHide}></i>
            </Modal.Header>

            <Modal.Body>
                {error && (
                    <Alert variant="danger" dismissible onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}

                <Form>
                    {/* Choix du format */}
                    <Form.Group className="mb-4">
                        <Form.Label><strong>Format d'export</strong></Form.Label>
                        <div>
                            <Form.Check
                                type="radio"
                                label={<><i className="bi bi-file-earmark-pdf text-danger me-1"></i> PDF</>}
                                name="exportFormat"
                                value="pdf"
                                checked={exportFormat === 'pdf'}
                                onChange={(e) => setExportFormat(e.target.value)}
                            />
                            <Form.Check
                                type="radio"
                                label={<><i className="bi bi-file-earmark-excel text-success me-1"></i> Excel</>}
                                name="exportFormat"
                                value="excel"
                                checked={exportFormat === 'excel'}
                                onChange={(e) => setExportFormat(e.target.value)}
                            />
                        </div>
                    </Form.Group>

                    {/* Option : Exporter tout */}
                    <Form.Group className="mb-3">
                        <Form.Check
                            type="checkbox"
                            label="Exporter toutes les données (sans filtre de date)"
                            name="export_all"
                            checked={exportFilters.export_all}
                            onChange={handleFilterChange}
                        />
                    </Form.Group>

                    {/* Filtres de dates (désactivés si "Exporter tout" est coché) */}
                    {!exportFilters.export_all && (
                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Date de début</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="start_date"
                                        value={exportFilters.start_date}
                                        onChange={handleFilterChange}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Date de fin</Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="end_date"
                                        value={exportFilters.end_date}
                                        onChange={handleFilterChange}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    )}
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={loading}>
                    Annuler
                </Button>
                <Button
                    variant="asako-btn asako-btn-primary"
                    onClick={handleExport}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Export en cours...
                        </>
                    ) : (
                        <>
                            <i className={`bi bi-${exportFormat === 'pdf' ? 'file-earmark-pdf' : 'file-earmark-excel'} me-2`}></i>
                            Exporter en {exportFormat.toUpperCase()}
                        </>
                    )}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ExportModal;