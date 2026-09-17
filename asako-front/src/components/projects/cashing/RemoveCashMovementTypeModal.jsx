import React, { useState } from "react";
import { Modal, OverlayTrigger, Tooltip, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import cashMovementTypeService from "services/cashMovementTypeService";

const RemoveCashMovementTypeModal = ({ cashMovementType, loadData }) => {
    const { projectId } = useParams();
    const [show, setShow] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleShow = () => setShow(true);
    const handleClose = () => {
        if (deleting) return;
        setShow(false);
    };

    const handleDelete = () => {
        setDeleting(true);
        cashMovementTypeService.deleteCashMovementType(projectId, cashMovementType.id)
            .then(() => {
                toast.success(`Type "${cashMovementType.name}" supprimé avec succès`);
                loadData();
                setShow(false);
            })
            .catch(error => {
                console.error(error);
                toast.error("Erreur lors de la suppression du type de mouvement.");
            })
            .finally(() => setDeleting(false));
    }

    return (
        <>
            <OverlayTrigger
                placement="top"
                delay={{ show: 250, hide: 400 }}
                overlay={tooltipDelete}
            >
                <button
                    className="asako-btn-icon asako-btn-danger"
                    onClick={handleShow}
                >
                    <i className="bi bi-trash-fill"></i>
                </button>
            </OverlayTrigger>

            <Modal className="asako__modal" show={show} centered onHide={handleClose}>
                <Modal.Header className="header">
                    <h4>Suppression d'un type de mouvement</h4>
                    <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: deleting ? "not-allowed" : "pointer", opacity: deleting ? 0.5 : 1 }}></i>
                </Modal.Header>
                <Modal.Body className="body">
                    <p>
                        Vous êtes sur le point de supprimer le type <strong>{cashMovementType.name}</strong>.
                        L'historique des mouvements déjà enregistrés avec ce type restera consultable,
                        mais il ne sera plus disponible pour de nouveaux mouvements.
                    </p>
                </Modal.Body>
                <Modal.Footer className="footer">
                    <button className="asako-btn asako-btn-secondary" onClick={handleClose} disabled={deleting}>
                        Annuler
                    </button>
                    <button className="asako-btn asako-btn-danger" onClick={handleDelete} disabled={deleting}>
                        {deleting ? (
                            <>
                                Suppression... <Spinner size="sm" className="ml-2" />
                            </>
                        ) : (
                            "Effacer"
                        )}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

const tooltipDelete = (
    <Tooltip id="tooltip">
        Effacer
    </Tooltip>
);

export default RemoveCashMovementTypeModal;