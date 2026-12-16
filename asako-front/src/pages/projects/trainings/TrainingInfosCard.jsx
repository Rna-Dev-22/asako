import React from "react";
import { Card, Spinner } from "react-bootstrap";

const TrainingInfosCard = ({ training, loading }) => {
    if (loading && !training) {
        return (
            <Card>
                <Card.Body className="text-center py-3">
                    <Spinner animation="border" size="sm" className="me-2" />
                    Chargement...
                </Card.Body>
            </Card>
        );
    }

    if (!training) {
        return (
            <Card>
                <Card.Body className="text-muted">Formation introuvable.</Card.Body>
            </Card>
        );
    }

    const formatNumber = (n) => (n ? n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "Non renseigné");

    return (
        <Card className="mb-4">
            <Card.Header>
                <strong>Détails de la formation</strong>
            </Card.Header>
            <Card.Body>
                <div>
                    <strong>Nom :</strong> {training.nom || "Non renseigné"}
                </div>
                <div className="mt-2">
                    <strong>Type :</strong> {training.training_type?.nom_type || "Non renseigné"}
                </div>
                <div className="mt-2">
                    <strong>Durée séance :</strong> {formatNumber(training.duree_seance)}
                </div>
                <div className="mt-2">
                    <strong>Durée formation :</strong> {formatNumber(training.duree_formation)}
                </div>
                <div className="mt-2">
                    <strong>Description :</strong>
                    {training.description ? (
                        <div
                            className="richtext richtext--compact"
                            dangerouslySetInnerHTML={{ __html: training.description }}
                        />
                    ) : (
                        <span className="text-muted">Non renseigné</span>
                    )}
                </div>
                <div className="mt-2">
                    <strong>Avantages :</strong>
                    {training.avantages ? (
                        <div
                            className="richtext richtext--compact"
                            dangerouslySetInnerHTML={{ __html: training.avantages }}
                        />
                    ) : (
                        <span className="text-muted">Non renseigné</span>
                    )}
                </div>
            </Card.Body>
        </Card>
    );
};

export default TrainingInfosCard;
