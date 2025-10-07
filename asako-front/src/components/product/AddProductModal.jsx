import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import notifyService from "services/notifyService";

export default function AddProductModal({ show, onHide, projectId, onSuccess }) {
    const [form, setForm] = useState({
        designation: "",
        description: "",
        prix_achat: "",
        prix_vente: "",
        tva: "20.00",
        type_produit: "",
        nombre: ""
    });
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const textareaRef = useRef(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await productService.getProductValideByProject(projectId);
                setProducts(data);
            } catch (err) {
                console.error("Erreur fetchProducts:", err);
            }
        };
        fetchProducts();
    }, [projectId]);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = textarea.scrollHeight + "px";
        }
    }, [form.description]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleChangenom = (e) => {
        const value = e.target.value;
        setNomTypeProduit(value);

        const selected = products.find((p) => p.name === value);
        if (selected) {
            setForm({ ...form, type_produit: selected.id });
        } else {
            setForm({ ...form, type_produit: "" }); 
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.type_produit) {
            setError("Veuillez choisir un produit valide.");
            return;
        }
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
            const res = await productService.createProductitem(payload);
            notifyService.success("produit ajouter avec succes")
            onSuccess(res);
            setForm({
                designation: "",
                description: "",
                prix_achat: "",
                prix_vente: "",
                tva: "",
                type_produit: "",
                nombre: ""
            });
            setNomTypeProduit("");
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la création");
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            <Form onSubmit={handleSubmit}>
                <Modal.Header className="text-white">
                    <Modal.Title>Ajouter un produit</Modal.Title>
                    <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={onHide}></i>
                </Modal.Header>
                <Modal.Body>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <div className="row">
                        <div className="col-md-6">
                            <Form.Group className="mb-2">
                                <Form.Label>Type de produit</Form.Label>
                                <Form.Control
                                    list="product-options"
                                    name="name"
                                    value={nomTypeProduit}
                                    onChange={handleChangenom}
                                    required
                                />
                                <datalist id="product-options">
                                    {products.map((p) => (
                                        <option key={p.id} value={p.name} />
                                    ))}
                                </datalist>
                            </Form.Group>
                            <Form.Group className="mb-2">
                                <Form.Label>Désignation</Form.Label>
                                <Form.Control name="designation" value={form.designation} onChange={handleChange} required />
                            </Form.Group>
                            <Form.Group className="mb-2">
                                <Form.Label>Description</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    ref={textareaRef}
                                    name="description"
                                    value={form.description}
                                    onChange={(e) => {
                                        handleChange(e);
                                        e.target.style.height = "auto";
                                        e.target.style.height = e.target.scrollHeight + "px";
                                    }}
                                />
                            </Form.Group>
                        </div>
                        <div className="col-md-6 d-flex flex-column align-items-center justify-content-center">
                            <div className="upload-box text-center p-3 border border-dashed rounded">
                                <img
                                    src="/black.jpg"
                                    alt="Produit"
                                    className="img-fluid mb-2"
                                />
                                <i className="bi bi-camera fs-3 mb-2"></i>
                                <div>Cliquez ou glissez ici pour ajouter un image</div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>Prix achat</Form.Label>
                            <Form.Control name="prix_achat" type="number" min={0} step="any" value={form.prix_achat} onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix vente</Form.Label>
                            <Form.Control name="prix_vente" type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>TVA (%)</Form.Label>
                            <Form.Control name="tva" type="number" min={0} max={100} step="any" value={form.tva} onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control name="nombre" type="number" min={0} value={form.nombre} onChange={handleChange} required />
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide} disabled={loading}>Annuler</Button>
                    <Button variant="primary" className="asako-btn asako-btn-primary" type="submit" disabled={loading}>
                        {loading ? (<><Spinner animation="border" size="sm" /> En cours...</>) : "Créer"}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
