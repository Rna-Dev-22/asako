import React, { useState } from "react";
import { Modal, Button, Spinner } from "react-bootstrap";
import productService from "services/productService";

export default function DeleteProductModal({ show, onHide, product, onSuccess }) {
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            await productService.deleteCustom(product.id);
            onSuccess();
        } catch (err) {
            console.error(err);
            alert("Erreur lors de la suppression");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            <Modal.Header closeButton>
                <Modal.Title>Supprimer le produit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Êtes-vous sûr de vouloir supprimer (soft-delete) le produit <strong>"{product?.name}"</strong> ?
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide} disabled={loading}>Annuler</Button>
                <Button variant="danger" onClick={handleDelete} disabled={loading}>
                    {loading ? (<><Spinner animation="border" size="sm" /> Suppression...</>) : "Supprimer"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
