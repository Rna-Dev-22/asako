import React, { useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";

export default function AddProductModal({ show, onHide, projectId, onSuccess }) {
    const [form, setForm] = useState({
        name: "",
        designation: "",
        description: "",
        prix_achat: "",
        prix_vente: "",
        tva: "",
        type_produit: "",
        nombre: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) { setError("Le nom est requis"); return; }
        setError("");
        setLoading(true);
        try {
            const payload = {
                ...form,
                project_id: parseInt(projectId, 10),
                prix_achat: form.prix_achat === "" ? null : parseFloat(form.prix_achat),
                prix_vente: form.prix_vente === "" ? null : parseFloat(form.prix_vente),
                tva: form.tva === "" ? null : parseFloat(form.tva),
                nombre: form.nombre === "" ? null : parseInt(form.nombre, 10)
            };
            const res = await productService.createCustom(payload);
            onSuccess(res);
            setForm({
                name: "",
                designation: "",
                description: "",
                prix_achat: "",
                prix_vente: "",
                tva: "",
                type_produit: "",
                nombre: ""
            });
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la création");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            <Form onSubmit={handleSubmit}>
                <Modal.Header className="text-white">
                    <Modal.Title>Ajouter un produit</Modal.Title>
                    <i
                        className="bi bi-x-lg fs-4 ms-auto close-button-custom"
                        onClick={onHide}
                    ></i>
                <Modal.Header closeButton>
                    <Modal.Title>Ajouter un produit</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <div className="alert alert-danger">{error}</div>}

                    <Form.Group className="mb-2">
                        <Form.Label>Nom</Form.Label>
                        <Form.Control name="name" value={form.name} onChange={handleChange} required />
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
                            <Form.Control name="prix_achat" type="number" min={0} step="any" value={form.prix_achat} onChange={handleChange} required/>
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix vente</Form.Label>
                            <Form.Control name="prix_vente" type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required/>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>TVA (%)</Form.Label>
                            <Form.Control name="tva" type="number" min={0} step="any" value={form.tva} onChange={handleChange} required/>
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control name="nombre" type="number" min={0}  value={form.nombre} onChange={handleChange} required/>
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
                        {loading ? (<><Spinner animation="border" size="sm" /> En cours...</>) : "Créer"}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
