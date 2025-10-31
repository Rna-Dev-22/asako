import React from "react";
import { Modal, Button, Spinner } from "react-bootstrap";
import "../assets/styles/components/_warning.scss";

export default function CustomAlertModal({
    show,
    onConfirm,
    onCancel,
    title = "Avertissement",
    message = "Êtes-vous sûr de vouloir continuer ?",
    confirmText = "Continuer",
    cancelText = "Annuler",
    laodingText = "execution",
    loading = false,
    iconSize = "large"
}) {
    return (
        <Modal show={show} onHide={onCancel} centered>
            <Modal.Header className="warning-color d-flex align-items-center">
                <Modal.Title className="alert-modal-title">{title}</Modal.Title>
                <i
                    className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                    onClick={onCancel}
                    role="button"
                ></i>
            </Modal.Header>
            <Modal.Body className="bg-white text-center">
                <i className={`bi bi-exclamation-triangle-fill text-warning fs-1 mb-3 icone-alert ${iconSize}`}></i>
                <p>{message}</p>
            </Modal.Body>
            <Modal.Footer className="bg-white d-flex justify-content-end border-0 pt-1">
                <Button variant="secondary" onClick={onCancel}>
                    {cancelText}
                </Button>
                <Button variant="danger" className="asako-btn asako-btn-warning ms-2 px-4" onClick={onConfirm}>
                    {loading ? (<><Spinner animation="border" size="sm" /> {laodingText}...</>) : `${confirmText}`}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
