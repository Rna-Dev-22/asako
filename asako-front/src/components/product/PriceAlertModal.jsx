import React from "react";
import { Modal, Button } from "react-bootstrap";
import "../../assets/styles/components/_productmodal.scss";

export default function PriceAlertModal({ show, onConfirm, onCancel }) {
    return (
        <Modal show={show} onHide={onCancel} centered>
            <Modal.Header className="warning-color d-flex align-items-center">
                <Modal.Title>Avertisement sur les informations</Modal.Title>
                <i
                    className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                    onClick={onCancel}
                    role="button"
                ></i>
            </Modal.Header>
            <Modal.Body className="bg-white text-center">
                <i className="bi bi-exclamation-triangle-fill text-warning fs-1 mb-3 icone-alert"></i>
                <p>
                    Le prix d’achat est <strong>supérieur</strong> au prix de vente.<br />
                    Êtes-vous sûr de vouloir continuer ?
                </p>
            </Modal.Body>
            <Modal.Footer className="bg-white d-flex justify-content-end border-0 pt-1">
                <Button variant="secondary" onClick={onCancel}>
                    Annuler
                </Button>
                <Button variant="danger" className="asako-btn asako-btn-warning ms-2 px-4" onClick={onConfirm}>
                    Continuer
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
