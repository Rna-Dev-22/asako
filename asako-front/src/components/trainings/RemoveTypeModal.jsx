import React from "react";
import { Modal } from "react-bootstrap";

const RemoveTypeModal = ({ type, onDelete, show, setShow }) => {
    const handleClose = () => setShow(false);

    const handleConfirm = () => {
        onDelete(type.id);
        handleClose();
    };

    return (
        <Modal className="asako__modal" show={show} centered onHide={handleClose}>
            <Modal.Header className="header">
                <h4>Suppression de type</h4>
                <i className="bi bi-x-lg" onClick={handleClose}></i>
            </Modal.Header>
            <Modal.Body className="body">
                <p>
                    Vous êtes sur le point de supprimer le type{" "}
                    <span style={{ color: "var(--danger-color)", fontWeight: "bold" }}>
                        "{type?.nom_type}"
                    </span>.
                </p>
            </Modal.Body>
            <Modal.Footer className="footer">
                <button className="asako-btn asako-btn-secondary" onClick={handleClose}>Annuler</button>
                <button className="asako-btn asako-btn-danger" onClick={handleConfirm}>Supprimer</button>
            </Modal.Footer>
        </Modal>
    );
};

export default RemoveTypeModal;
