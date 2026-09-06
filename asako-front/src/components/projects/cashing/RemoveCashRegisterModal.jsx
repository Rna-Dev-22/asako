import React, { useState } from "react";
import { Modal, OverlayTrigger, Tooltip, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import cashRegisterService from "services/cashRegisterService";

const RemoveCashRegisterModal = ({ cashRegister, loadData }) => {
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
        cashRegisterService.deleteCashRegister(projectId, cashRegister.id)
            .then(() => {
                toast.success(`Caisse "${cashRegister.name}" supprimée avec succès.`);
                loadData();
                setShow(false);
            })
            .catch(error => {
                console.error(error);
                toast.error("Erreur lors de la suppression de la caisse.");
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
                    <h4>Suppression d'une caisse</h4>
                    <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: deleting ? "not-allowed" : "pointer", opacity: deleting ? 0.5 : 1 }}></i>
                </Modal.Header>
                <Modal.Body className="body">
                    <p>
                        Vous êtes sur le point de supprimer la caisse <strong>{cashRegister.name}</strong>.
                        L'historique des mouvements déjà enregistrés sur cette caisse restera consultable,
                        mais elle ne sera plus disponible pour de nouveaux mouvements.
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

export default RemoveCashRegisterModal;