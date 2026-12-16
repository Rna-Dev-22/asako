import React, { useState, useEffect, useRef, useCallback } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import notifyService from "services/notifyService";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import PriceAlertModal from "./PriceAlertModal";
import FormRequired from "components/FormRequired";

export default function AddProductModal({ show, onHide, projectId, onSuccess }) {
    const handleClose = () => {
        setForm({
            designation: "",
            description: "",
            prix_achat: "",
            prix_vente: "",
            tva: "0.00",
            type_produit: "",
            nombre: "",
        });
        setNomTypeProduit("");
        setApplyTva(false);
        setError("");
        onHide();
    };

    const [showAlert, setShowAlert] = useState(false);
    const [form, setForm] = useState({
        designation: "",
        description: "",
        prix_achat: "",
        prix_vente: "",
        tva: "0.00",
        type_produit: "",
        nombre: "",
    });
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [applyTva, setApplyTva] = useState(false);

    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
    const fileInputRef = useRef(null);

    const MAX_SIZE_MB = 8 * 1024 * 1024;
    const maxRedimension = 10;
    const controlQuality = 0.9;
    const restDimension = 0.85;
    const minWith = 200;

    useEffect(() => {
        return () => {
            if (imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl);
            }
        };
    }, [imagePreviewUrl]);

    const fetchProducts = useCallback(async () => {
        try {
            const data = await productService.getProductValideByProject(projectId);
            setProducts(data);
        } catch (err) {
            console.error("Erreur fetchProducts:", err);
        }
    }, [projectId]);

    useEffect(() => {
        if (show) {
            fetchProducts();
            // L'ancienne URL d'aperçu est libérée par l'effet de nettoyage ci-dessus
            setImagePreviewUrl(null);
            setSelectedFile(null);
            setError("");
        }
    }, [show, fetchProducts]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const convertToPngAndCompress = (file, maxSizeMB = MAX_SIZE_MB) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = async () => {
                    const canvas = document.createElement("canvas");
                    const ctx = canvas.getContext("2d");

                    let width = img.width;
                    let height = img.height;
                    const ratio = width / height;
                    const target = maxSizeMB;

                    let blob = null;
                    let attempts = 0;

                    while (attempts < maxRedimension) {
                        attempts++;
                        canvas.width = width;
                        canvas.height = height;
                        ctx.drawImage(img, 0, 0, width, height);
                        blob = await new Promise((res) => canvas.toBlob(res, "image/webp", controlQuality));

                        if (blob && blob.size <= target) break;
                        width = Math.floor(width * restDimension);
                        height = Math.floor(width / ratio);
                        if (width < minWith) break;
                    }
                    if (!blob) reject("Compression échouée.");
                    resolve(new File([blob], `product_${Date.now()}.webp`, { type: blob.type }));
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (imagePreviewUrl) {
            URL.revokeObjectURL(imagePreviewUrl);
        }

        try {
            const pngFile = await convertToPngAndCompress(file, MAX_SIZE_MB);
            const previewUrl = URL.createObjectURL(pngFile);
            setSelectedFile(pngFile);
            setImagePreviewUrl(previewUrl);
        } catch (err) {
            console.error(err);
            notifyService.error("Erreur lors du traitement de l'image.");
            setSelectedFile(null);
            setImagePreviewUrl(null);
        }
    };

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
        if (!form.designation || form.designation.trim() === "" || form.designation === "<p><br></p>") {
            setError("La désignation est obligatoire");
            notifyService.error("La désignation est obligatoire");
            return;
        }
        if (parseFloat(form.prix_achat) > parseFloat(form.prix_vente)) {
            setShowAlert(true);
            return;
        } else {
            await handleConfirmSubmit(e);
        }
    };

    const handleConfirmSubmit = async (e) => {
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
                nombre: form.nombre === "" ? null : parseInt(form.nombre, 10),
            };
            const res = await productService.createProductitem(payload);
            const idProductItem = res.id;

            if (selectedFile) {
                const formData = new FormData();
                formData.append("picture", selectedFile);

                await productService.updatePinctureProductItem(idProductItem, formData);
            }

            handleClose();
            notifyService.success("produit ajouter avec succès");
            setLoading(false);
            onSuccess(res);
            setShowAlert(false);
            setForm({
                designation: "",
                description: "",
                prix_achat: "",
                prix_vente: "",
                tva: "0.00",
                type_produit: "",
                nombre: "",
            });
            setNomTypeProduit("");
            setLoading(false);
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la création");
            setLoading(false);
        }
    };

    const quillModule = {
        toolbar: [
            [{ header: [1, 2, false] }],
            ["bold", "italic", "underline", "strike", "blockquote"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link"],
            ["clean"],
        ],
    };

    const quillFormat = ["header", "bold", "italic", "underline", "strike", "blockquote", "list", "bullet", "link"];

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
                                    <Form.Label>
                                        Type de produit <FormRequired />{" "}
                                    </Form.Label>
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
                                    <Form.Label>
                                        Désignation <FormRequired />{" "}
                                    </Form.Label>
                                    <ReactQuill
                                        theme="snow"
                                        className="bg-white "
                                        value={form.designation}
                                        onChange={(value) => setForm({ ...form, designation: value })}
                                        modules={quillModule}
                                        formats={quillFormat}
                                        placeholder="Écrivez la désignation ici..."
                                    />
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
                                </Form.Group>
                            </div>
                            <div className="col-md-6 d-flex flex-column align-items-center justify-content-center">
                                <div
                                    className="upload-container"
                                    title="Cliquer pour modifier"
                                    onClick={() => fileInputRef.current.click()}
                                >
                                    {imagePreviewUrl ? (
                                        <img src={imagePreviewUrl} alt="Aperçu du produit" className="upload-preview" />
                                    ) : (
                                        <>
                                            <i className="bi bi-image fs-1 mb-2"></i>
                                            <i className="bi bi-camera fs-3 mb-2"></i>
                                            <div>Cliquez ou glissez ici pour modifier</div>
                                        </>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/*"
                                        ref={fileInputRef}
                                        className="upload-input-hidden"
                                        onChange={handleFileChange}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col mb-2">
                                <Form.Label>
                                    Prix d'achat (Ar)
                                    <FormRequired />
                                </Form.Label>
                                <Form.Control
                                    placeholder="Prix d'achat"
                                    max={99999999}
                                    name="prix_achat"
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={form.prix_achat}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="col mb-2">
                                <Form.Label>
                                    Prix de vente (Ar)
                                    <FormRequired />
                                </Form.Label>
                                <Form.Control
                                    name="prix_vente"
                                    placeholder="Prix de vente"
                                    max={99999999}
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={form.prix_vente}
                                    onChange={handleChange}
                                    required
                                />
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
                                <Form.Control
                                    name="tva"
                                    placeholder="TVA"
                                    disabled={!applyTva}
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="any"
                                    value={form.tva}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="col mb-2">
                                <Form.Label>
                                    Nombre du produit en stock <FormRequired />
                                </Form.Label>
                                <Form.Control
                                    name="nombre"
                                    placeholder="Nombre du produit en stock"
                                    type="number"
                                    min={0}
                                    max={99999999}
                                    value={form.nombre}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={onHide} disabled={loading}>
                            Annuler
                        </Button>
                        <Button
                            variant="primary"
                            className="asako-btn asako-btn-primary"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Spinner animation="border" size="sm" /> En cours...
                                </>
                            ) : (
                                "Créer"
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <PriceAlertModal show={showAlert} onConfirm={handleConfirmSubmit} onCancel={() => setShowAlert(false)} />
        </>
    );
}
