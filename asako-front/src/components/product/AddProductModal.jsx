import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import notifyService from "services/notifyService";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";


export default function AddProductModal({ show, onHide, projectId, onSuccess }) {
    const handleClose = () => {
        setForm({
            designation: "",
            description: "",
            prix_achat: "",
            prix_vente: "",
            tva: "0.00",
            type_produit: "",
            nombre: ""
        });
        setNomTypeProduit("");
        setApplyTva(false);
        setError("");
        onHide();
    };


    const [form, setForm] = useState({
        designation: "",
        description: "",
        prix_achat: "",
        prix_vente: "",
        tva: "0.00",
        type_produit: "",
        nombre: ""
    });
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [applyTva, setApplyTva] = useState(false);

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

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleApplyTvaChange = (e) => {
        const checked = e.target.checked;
        setApplyTva(checked);
        setForm({ ...form, tva: checked ? "20.00" : "0.00" });
    };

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
            handleClose();
            notifyService.success("produit ajouter avec succes");
            setLoading(false);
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

    const quillModule = {
        toolbar: [
            [{ header: [1, 2, false] }],
            ["bold", "italic", "underline", "strike", "blockquote"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link"],
            ["clean"]
        ]
    };

    const quillFormat = [
        "header",
        "bold", "italic", "underline", "strike", "blockquote",
        "list", "bullet",
        "link"
    ];

    return (
        <>
            <Modal show={show} onHide={onHide} size="lg">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="text-white">
                        <Modal.Title>Ajouter un produit</Modal.Title>
                        <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={onHide}></i>
                    </Modal.Header>
                    <Modal.Body>
                        {error && <div className="alert alert-danger">{error}</div>}
                        <div className="row">
                            <div className="col-md-6 scrollable-quill-section">
                                <Form.Group className="mb-2">
                                    <Form.Label>Type de produit</Form.Label>
                                    <Form.Control
                                        list="product-options"
                                        name="name"
                                        value={nomTypeProduit}
                                        onChange={handleChangenom}
                                        required
                                        placeholder="Type de produit"
                                    />
                                    <datalist id="product-options">
                                        {products.map((p) => (
                                            <option key={p.id} value={p.name} />
                                        ))}
                                    </datalist>
                                </Form.Group>
                                <Form.Group className="mb-2 ">
                                    <Form.Label>Désignation</Form.Label>
                                    <ReactQuill
                                        theme="snow"
                                        className="bg-white "
                                        value={form.designation}
                                        onChange={(value) => setForm({ ...form, designation: value })}
                                        modules={quillModule}
                                        formats={quillFormat}
                                        placeholder="Écrivez la désignation ici..."
                                    />
                                    <Form.Control isInvalid={!!error} style={{ display: "none" }} />
                                    <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group className="mb-2">
                                    <Form.Label>Description</Form.Label>
                                    <ReactQuill
                                        className="bg-white"
                                        theme="snow"
                                        value={form.description}
                                        onChange={(value) => setForm({ ...form, description: value })}
                                        modules={quillModule}
                                        formats={quillFormat}
                                        placeholder="Écrivez la description ici..."
                                    />
                                    <Form.Control isInvalid={!!error} style={{ display: "none" }} />
                                    <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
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
                                <Form.Label>Prix d'achat</Form.Label>
                                <Form.Control placeholder="Prix d'achat" max={99999999} name="prix_achat" type="number" min={0} step="any" value={form.prix_achat} onChange={handleChange} required />
                            </div>
                            <div className="col mb-2">
                                <Form.Label>Prix de vente</Form.Label>
                                <Form.Control name="prix_vente" placeholder="Prix de vente" max={99999999} type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="row">
                            <div className="col mb-2 d-flex align-items-center">
                                <Form.Check
                                    type="checkbox"
                                    id="apply-tva"
                                    label="Appliquer TVA"
                                    checked={applyTva}
                                    onChange={handleApplyTvaChange}
                                    className="checkbox-align"
                                />
                                <datalist id="product-options">
                                    {products.map((p) => (
                                        <option key={p.id} value={p.name} />
                                    ))}
                                </datalist>
                            <Form.Group className="mb-2 ">
                                <Form.Label>Désignation</Form.Label>
                                <ReactQuill
                                    theme="snow"
                                    className="bg-white "
                                    value={form.designation}
                                    onChange={(value) => setForm({ ...form, designation: value })}
                                    modules={quillModule}
                                    formats={quillFormat}
                                    placeholder="Écrivez la désignation ici..."
                                />
                                <Form.Control isInvalid={!!error} style={{ display: "none" }} />
                                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
                            </Form.Group>
                            <Form.Group className="mb-2">
                                <Form.Label>Description</Form.Label>
                                <ReactQuill
                                    className="bg-white"
                                    theme="snow"
                                    value={form.description}
                                    onChange={(value) => setForm({ ...form, description: value })}
                                    modules={quillModule}
                                    formats={quillFormat}
                                    placeholder="Écrivez la description ici..."
                                />
                                <Form.Control isInvalid={!!error} style={{ display: "none" }} />
                                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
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
                            <Form.Label>Prix d'achat</Form.Label>
                            <Form.Control placeholder="Prix d'achat" max={99999999} name="prix_achat" type="number" min={0} step="any" value={form.prix_achat} onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix de vente</Form.Label>
                            <Form.Control name="prix_vente" placeholder="Prix de vente" max={99999999} type="number" min={0} step="any" value={form.prix_vente} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2 d-flex align-items-center">
                            <Form.Check
                                type="checkbox"
                                id="apply-tva"
                                label="Appliquer TVA"
                                checked={applyTva}
                                onChange={handleApplyTvaChange}
                                className="checkbox-align"
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>TVA (%)</Form.Label>
                            <Form.Control name="tva" placeholder="TVA" disabled={!applyTva} type="number" min={0} max={100} step="any" value={form.tva} onChange={handleChange} required />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Nombre du produit en stock</Form.Label>
                            <Form.Control name="nombre" placeholder="Nombre du produit en stock" type="number" min={0} max={99999999} value={form.nombre} onChange={handleChange} required />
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
        </>
    );
}
