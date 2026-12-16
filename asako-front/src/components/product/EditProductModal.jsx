import React, { useEffect, useState, useCallback } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import { useRef } from "react";
import notifyService from "services/notifyService";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import PriceAlertModal from "./PriceAlertModal";
import FormRequired from "components/FormRequired";
import utilService from "services/utilService";

export default function EditProductModal({ show, onHide, product, onSuccess, projectId }) {
    const [showAlert, setShowAlert] = useState(false);
    const item = product;
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState({
        type_produit: item.type_produit ?? "",
        designation: item.designation ?? "",
        description: item.description ?? "",
        prix_achat: item.prix_achat ?? "",
        prix_vente: item.prix_vente ?? "",
        tva: item.tva ?? "",
        nombre: item.nombre ?? "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const textareaRef = useRef(null);
    const [nomTypeProduit, setNomTypeProduit] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
    const fileInputRef = useRef(null);
    const [urlImage, setUrlImage] = useState("");
    const [existingImage, setExistingImage] = useState(false);

    const MAX_SIZE_MB = 8 * 1024 * 1024;
    const maxRedimension = 10;
    const controlQuality = 0.9;
    const restDimension = 0.85;
    const minWith = 200;

    useEffect(() => {
        if (product.picture) {
            utilService
                .getFile(product.picture)
                .then((result) => {
                    setUrlImage(result);
                })
                .catch((error) => console.error(error));
        }
    }, [product.picture]);

    const fetchProducts = useCallback(async () => {
        try {
            const data = await productService.getProductByProject(projectId);
            setProducts(data);
        } catch (err) {
            console.error("Erreur fetchProducts:", err);
        }
    }, [projectId]);

    useEffect(() => {
        if (show) {
            fetchProducts();
            setExistingImage(product.picture);
            setSelectedFile(null);
            setSelectedFile(null);
            setImagePreviewUrl(null);
            setError("");
        }
    }, [show, projectId, product, fetchProducts]);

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
            designation: product.designation ?? "",
            description: product.description ?? "",
            prix_achat: product.prix_achat ?? "",
            prix_vente: product.prix_vente ?? "",
            tva: product.tva ?? "",
            type_produit: product.type_produit ?? "",
            nombre: product.nombre ?? "",
        });
    }, [product]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.designation || form.designation.trim() === "" || form.designation === "<p><br></p>") {
            setError("La désignation est obligatoire");
            notifyService.error("La désignation est obligatoire");
            return;
        }
        if (!product.picture && !imagePreviewUrl) {
            setError("L'image est obligatoire");
            notifyService.error("L'image est obligatoire");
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
        setLoading(true);
        try {
            const payload = { ...form };
            if (payload.prix_achat !== "") payload.prix_achat = parseFloat(payload.prix_achat);
            if (payload.prix_vente !== "") payload.prix_vente = parseFloat(payload.prix_vente);
            if (payload.tva !== "") payload.tva = parseFloat(payload.tva);
            if (payload.nombre !== "") payload.nombre = parseInt(payload.nombre, 10);
            if (payload.type_produit !== "") payload.type_produit = parseInt(payload.type_produit, 10);
            const CurentProductItem = await productService.updateProductItems(product.id, payload);
            if (selectedFile) {
                const idProductItem = CurentProductItem.id;
                const formData = new FormData();
                formData.append("picture", selectedFile);
                await productService.updatePinctureProductItem(idProductItem, formData);
            }
            notifyService.success("produit modifié avec succès");
            onSuccess();
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.message || "Erreur lors de la mise à jour");
        } finally {
            setLoading(false);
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
    const uploadContainerTitle = existingImage || product.image_url ? "Cliquer pour modifier" : "Cliquer pour ajouter";

    return (
        <>
            <Modal show={show} onHide={onHide} size="lg">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="text-white">
                        <Modal.Title>Modifier le produit</Modal.Title>
                        <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={onHide}></i>
                    </Modal.Header>
                    <Modal.Body>
                        {error && <div className="alert alert-danger">{error}</div>}
                        <div className="row">
                            <div className="col-md-6 scrollable-quill-section">
                                <Form.Group className="mb-2">
                                    <Form.Label>
                                        Type de produit <FormRequired />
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
                                <Form.Group className="mb-2">
                                    <Form.Label>
                                        Désignation <FormRequired />{" "}
                                    </Form.Label>
                                    <ReactQuill
                                        theme="snow"
                                        className="bg-white"
                                        value={form.designation}
                                        onChange={(value) => setForm({ ...form, designation: value })}
                                        modules={quillModule}
                                        formats={quillFormat}
                                        placeholder="Modifier la désignation..."
                                        required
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
                                        placeholder="Modifier la description..."
                                    />
                                </Form.Group>
                            </div>
                            <div className="col-md-6 d-flex flex-column align-items-center justify-content-center">
                                <div
                                    className="upload-container"
                                    title={uploadContainerTitle}
                                    onClick={() => fileInputRef.current.click()}
                                >
                                    {imagePreviewUrl ? (
                                        <img src={imagePreviewUrl} alt="Aperçu du produit" className="upload-preview" />
                                    ) : existingImage ? (
                                        <>
                                            <img
                                                src={urlImage}
                                                alt="Visuel actuel du produit"
                                                className="upload-preview"
                                            />
                                            <button
                                                type="button"
                                                className="asako-btn-icon asako-btn-primary mt-2"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    fileInputRef.current.click();
                                                }}
                                            >
                                                <i className="bi bi-pencil-fill"></i>
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-image fs-1 mb-2"></i>
                                            <i className="bi bi-camera fs-3 mb-2"></i>
                                            <div>Cliquez ou glissez ici pour ajouter</div>
                                            {product.image_url && !selectedFile && (
                                                <small className="mt-1">(Image actuelle affichée)</small>
                                            )}
                                        </>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    style={{ display: "none" }}
                                    onChange={handleFileChange}
                                />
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
                                    name="prix_achat"
                                    max={99999999}
                                    value={form.prix_achat}
                                    type="number"
                                    min={0}
                                    step="any"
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
                                    placeholder="Prix de vente"
                                    name="prix_vente"
                                    type="number"
                                    max={99999999}
                                    min={0}
                                    step="any"
                                    value={form.prix_vente}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="row">
                            <div className="col mb-2">
                                <Form.Label>
                                    TVA (%) <FormRequired />
                                </Form.Label>
                                <Form.Control
                                    name="tva"
                                    placeholder="TVA"
                                    value={form.tva}
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="any"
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
                                    max={99999999}
                                    min={0}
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
                        <Button className="asako-btn asako-btn-primary" type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    <Spinner animation="border" size="sm" /> En cours...
                                </>
                            ) : (
                                "Enregistrer"
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <PriceAlertModal show={showAlert} onConfirm={handleConfirmSubmit} onCancel={() => setShowAlert(false)} />
        </>
    );
}
