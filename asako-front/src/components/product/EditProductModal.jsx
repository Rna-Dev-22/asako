import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";

export default function EditProductModal({ show, onHide, product, onSuccess }) {
    const item = product?.product_item || {};
    const [form, setForm] = useState({
        name: product?.name ?? "",
        designation: item.designation ?? "",
        description: item.description ?? "",
        prix_achat: item.prix_achat ?? "",
        prix_vente: item.prix_vente ?? "",
        tva: item.tva ?? "",
        type_produit: item.type_produit ?? "",
        nombre: item.nombre ?? ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setForm({
            name: product?.name ?? "",
            designation: item.designation ?? "",
            description: item.description ?? "",
            prix_achat: item.prix_achat ?? "",
            prix_vente: item.prix_vente ?? "",
            tva: item.tva ?? "",
            type_produit: item.type_produit ?? "",
            nombre: item.nombre ?? ""
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = { ...form };
            if (payload.prix_achat !== "") payload.prix_achat = parseFloat(payload.prix_achat);
            if (payload.prix_vente !== "") payload.prix_vente = parseFloat(payload.prix_vente);
            if (payload.tva !== "") payload.tva = parseFloat(payload.tva);
            if (payload.nombre !== "") payload.nombre = parseInt(payload.nombre, 10);

            await productService.updateCustom(product.id, payload);
            onSuccess();
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la mise à jour");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            <Form onSubmit={handleSubmit}>
                <Modal.Header className="text-white">
                    <Modal.Title >Modifier le produit</Modal.Title>
                    <i
                        className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                        onClick={onHide}
                    ></i>
                </Modal.Header>
                <Modal.Body>
                    {error && <div className="alert alert-danger">{error}</div>}

                    <Form.Group className="mb-2">
                        <Form.Label>Nom</Form.Label>
                        <Form.Control name="name" value={form.name} onChange={handleChange} required/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Désignation</Form.Label>
                        <Form.Control name="designation" value={form.designation} onChange={handleChange} required/>
                    </Form.Group>

                    <Form.Group className="mb-2">
                        <Form.Label>Description</Form.Label>
                        <Form.Control as="textarea" rows={2} name="description" value={form.description} onChange={handleChange} />
                    </Form.Group>

                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>Prix achat</Form.Label>
                            <Form.Control name="prix_achat" value={form.prix_achat} type="number" min={0} step="any" onChange={handleChange} required/>
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix vente</Form.Label>
                            <Form.Control name="prix_vente" type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required/>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>TVA (%)</Form.Label>
                            <Form.Control name="tva" value={form.tva} type="number" min={0} step="any" onChange={handleChange} required/>
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control name="nombre" type="number" min={0} value={form.nombre} onChange={handleChange} required/>
                        </div>
                    </div>

                    <Form.Group className="mb-2">
                        <Form.Label>Type produit</Form.Label>
                        <Form.Control name="type_produit" value={form.type_produit} onChange={handleChange} />
                    </Form.Group>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide} disabled={loading}>Annuler</Button>
                    <Button variant="primary" type="submit" disabled={loading}>
                        {loading ? (<><Spinner animation="border" size="sm" /> En cours...</>) : "Enregistrer"}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
