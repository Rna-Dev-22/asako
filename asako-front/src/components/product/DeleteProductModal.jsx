import React, { useState } from "react";
import { Modal, Button, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import notifyService from "services/notifyService";

export default function DeleteProductModal({ show, onHide, product, onSuccess }) {
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            await productService.deleteProductItems(product.id);
            await productService.deletePinctureProductItem(product.id);
            notifyService.success("produit supprimé avec succès");
            onSuccess();
        } catch (err) {
            console.error(err);
            notifyService.error("erreur lors de la supprission")
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            <Modal.Header className="text-white">
                <Modal.Title >Supprimer le produit</Modal.Title>
                <i
                    className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                    onClick={onHide}
                ></i>
            </Modal.Header>
            <Modal.Body>
                Êtes-vous sûr de vouloir supprimer ce produit ?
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
