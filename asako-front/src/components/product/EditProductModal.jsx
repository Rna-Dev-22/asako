import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import { useRef } from "react";
import notifyService from "services/notifyService";

export default function EditProductModal({ show, onHide, product, onSuccess, projectId }) {
    const item = product;
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState({
        type_produit: item.type_produit ?? "",
        designation: item.designation ?? "",
        description: item.description ?? "",
        prix_achat: item.prix_achat ?? "",
        prix_vente: item.prix_vente ?? "",
        tva: item.tva ?? "",
        nombre: item.nombre ?? ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const textareaRef = useRef(null);
    const [nomTypeProduit, setNomTypeProduit] = useState("");

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await productService.getProductByProject(projectId);
                setProducts(data);
            } catch (err) {
                console.error("Erreur fetchProducts:", err);
            }
        };
        fetchProducts();
    }, [projectId]);

    useEffect(() => {
        const fetchNom = async () => {
            try {
                const hisProduct = await productService.getProductById(product.type_produit);
                setNomTypeProduit(hisProduct.name);
            } catch (err) {
                console.error("Erreur fetchProducts:", err);
                alert("Erreur lors de la récupération des produits");
            }
        };

        if (product?.type_produit) {
            fetchNom();
        }
    }, [product]);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = textarea.scrollHeight + "px";
        }
    }, [form.description]);

    useEffect(() => {
        setForm({
            designation: item.designation ?? "",
            description: item.description ?? "",
            prix_achat: item.prix_achat ?? "",
            prix_vente: item.prix_vente ?? "",
            tva: item.tva ?? "",
            type_produit: item.type_produit ?? "",
            nombre: item.nombre ?? ""
        });
    }, [product]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = { ...form };
            if (payload.prix_achat !== "") payload.prix_achat = parseFloat(payload.prix_achat);
            if (payload.prix_vente !== "") payload.prix_vente = parseFloat(payload.prix_vente);
            if (payload.tva !== "") payload.tva = parseFloat(payload.tva);
            if (payload.nombre !== "") payload.nombre = parseInt(payload.nombre, 10);
            if (payload.type_produit !== "") payload.type_produit = parseInt(payload.type_produit, 10);
            await productService.updateProductItems(product.id, payload);
            notifyService.success("produit modifié avec succes");
            onSuccess();
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la mise à jour");
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleChangenom = (e) => {
        const value = e.target.value;
        setNomTypeProduit(value);
        const selected = products.find((p) => p.name === value);
        if (selected) {
            setForm({ ...form, type_produit: selected.id });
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
                                <div>Cliquez ou glissez ici pour modifier</div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>Prix achat</Form.Label>
                            <Form.Control name="prix_achat" value={form.prix_achat} type="number" min={0} step="any" onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix vente</Form.Label>
                            <Form.Control name="prix_vente" type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>TVA (%)</Form.Label>
                            <Form.Control name="tva" value={form.tva} type="number" min={0} max={100} step="any" onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control name="nombre" type="number" min={0} value={form.nombre} onChange={handleChange} required />
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide} disabled={loading}>Annuler</Button>
                    <Button className="asako-btn asako-btn-primary" type="submit" disabled={loading}>
                        {loading ? (<><Spinner animation="border" size="sm" /> En cours...</>) : "Enregistrer"}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
