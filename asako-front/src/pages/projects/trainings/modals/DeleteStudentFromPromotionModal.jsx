import React, { useState, useCallback } from "react";
import { Modal, Spinner } from "react-bootstrap";
import promotionService from "services/promotionService";
import { toast } from "react-toastify";

const DeleteStudentFromPromotionModal = ({
    studentId,
    studentFullname,
    trainingId,
    promotionId,
    promotion,
    projectId,
    onDone,
}) => {
    const [show, setShow] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleOpen = useCallback(async () => {
        setShow(true);
    }, []);

    const handleClose = useCallback(() => {
        setShow(false);
    }, []);

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        try {
            await promotionService.removeStudentFromPromotion(promotionId, studentId, projectId);
            toast.success(`L'étudiant "${studentFullname}" supprimé de la ${promotion?.nom}.`);
            if (onDone) onDone();
        } catch {
            toast.error("Erreur lors de la suppression.");
        } finally {
            setShow(false);
            setIsDeleting(false);
        }
    };
    return (
        <>
            <button onClick={handleOpen} className="asako-btn-icon asako-btn-danger" title="Supprimer l'étudiant">
                <i className="bi bi-trash-fill"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal" size="md">
                <Modal.Header className="header">
                    <Modal.Title>Confirmer la suppression</Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: "pointer" }}></i>
                </Modal.Header>

                <Modal.Body>
                    Êtes-vous sûr de vouloir supprimer <strong>{studentFullname}</strong> de la
                    <strong> {promotion?.nom}</strong> ? (Suppression logique)
                </Modal.Body>

                <Modal.Footer>
                    <button
                        className="asako-btn asako-btn-secondary"
                        onClick={handleClose}
                        type="button"
                        disabled={isDeleting}
                    >
                        Annuler
                    </button>
                    <button className="asako-btn asako-btn-danger" onClick={handleConfirmDelete} disabled={isDeleting}>
                        {isDeleting ? (
                            <>
                                Suppression en cours <Spinner size="sm" className="ms-2" />
                            </>
                        ) : (
                            "Supprimer"
                        )}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default DeleteStudentFromPromotionModal;
