import React from "react";
import { Modal, Button } from "react-bootstrap";
import "../../assets/styles/components/_productmodal.scss";

export default function PriceAlertModal({ show, onConfirm, onCancel }) {
    return (
        <Modal show={show} onHide={onCancel} centered>
            <Modal.Header className="warning-color d-flex align-items-center">
                <Modal.Title>Alerte de prix</Modal.Title>
                <i
                    className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                    onClick={onCancel}
                    role="button"
                ></i>
            </Modal.Header>
            <Modal.Body className="text-center">
                <p>
                    Le prix d’achat est <strong>supérieur</strong> au prix de vente.<br />
                    Êtes-vous sûr de vouloir continuer ?
                </p>
            </Modal.Body>
            <Modal.Footer className="d-flex justify-content-center">
                <Button variant="secondary" className="px-4" onClick={onCancel}>
                    Annuler
                </Button>
                <Button variant="primary" className="asako-btn asako-btn-primary" onClick={onConfirm}>
                    Continuer
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
