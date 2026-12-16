import React, { useEffect, useState, useCallback } from "react";
import { Modal, Button, Spinner, Form, Table, InputGroup } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faSearch, faTimes } from "@fortawesome/free-solid-svg-icons";
import productService from "services/productService";
import "../../assets/styles/components/_productmodal.scss";
import notifyService from "services/notifyService";
import CustomAlertModal from "components/CustomAlertModal";

export default function ProductModal({ show, onHide, projectId, simpleOneHide, simpleOneShow }) {
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [query, setQuery] = useState("");
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({ name: "", project_id: projectId });

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [totalPages, setTotalPages] = useState(1);

    const [showAlert, setShowAlert] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);

    const existName = 1;

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            let data;
            if (query) {
                data = await productService.getProductsFilterByprojectId(projectId, query);
            } else {
                data = await productService.getProductValideByProject(projectId);
            }

            setTotalPages(Math.ceil(data.length / pageSize));
            setProducts(data.slice((page - 1) * pageSize, page * pageSize));
        } catch (err) {
            console.error(err);
            alert("Erreur lors du chargement des produits");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, projectId, query]);

    useEffect(() => {
        if (show) fetchProducts();
    }, [show, query, page, pageSize, fetchProducts]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            if (editing) {
                const mess = await productService.updateProducts(editing.id, formData);
                if (Number(mess) === existName) {
                    const message = "Erreur lors de la modification. Le produit " + formData.name + " existe déjà.";
                    notifyService.error(message);
                    return;
                }
                notifyService.success("type de produit modifié avec succès");
            } else {
                const mess = await productService.createProduct(formData);
                if (Number(mess) === existName) {
                    const message = "Erreur lors de la création. Le produit " + formData.name + " existe déjà.";
                    notifyService.error(message);
                    return;
                }
                notifyService.success("type de produit ajouté avec succès");
            }
            setFormData({ name: "", project_id: projectId });
            setEditing(null);
            fetchProducts();
        } catch (err) {
            console.error(err);
            notifyService.error("Ce nom de produit existe déjà.");
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = (p) => {
        setProductToDelete(p);
        setShowAlert(true);
        simpleOneHide();
    };

    const handleCancelAlert = () => {
        setShowAlert(false);
        simpleOneShow();
    };

    const handleConfirmDelete = async () => {
        try {
            setLoading(true);
            await productService.deleteProducts(productToDelete.id);
            notifyService.success("Type de produit supprimé avec succès");
            simpleOneShow();
            fetchProducts();
        } catch (err) {
            console.error(err);
            notifyService.error("Erreur lors de la suppression");
        } finally {
            setLoading(false);
            setShowAlert(false);
            setProductToDelete(null);
        }
    };

    return (
        <>
            <Modal show={show} onHide={onHide}>
                <Modal.Header className="text-white">
                    <Modal.Title>Gestion de type de produit</Modal.Title>
                    <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={onHide}></i>
                </Modal.Header>
                <Modal.Body>
                    <InputGroup className="mb-3">
                        <InputGroup.Text>
                            <FontAwesomeIcon icon={faSearch} />
                        </InputGroup.Text>
                        <Form.Control
                            placeholder="Rechercher un produit..."
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setPage(1);
                            }}
                        />
                        {query && (
                            <Button variant="outline-secondary" onClick={() => setQuery("")}>
                                <FontAwesomeIcon icon={faTimes} />
                            </Button>
                        )}
                    </InputGroup>

                    <Form onSubmit={handleSubmit} className="mb-3 d-flex gap-2">
                        <Form.Control
                            placeholder="Nom du produit"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <Button type="submit" className="asako-btn asako-btn-primary">
                            {loading ? <Spinner animation="border" size="sm" /> : editing ? "Modifier" : "Ajouter"}
                        </Button>
                        {editing && (
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setEditing(null);
                                    setFormData({ name: "", project_id: projectId });
                                }}
                            >
                                Annuler
                            </Button>
                        )}
                    </Form>

                    {loading ? (
                        <div className="text-center">
                            <Spinner animation="border" />
                        </div>
                    ) : (
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th className="colonne-nom">Nom</th>
                                    <th className="colonne-actions">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length > 0 ? (
                                    products.map((p) => (
                                        <tr key={p.id}>
                                            <td>{p.name}</td>
                                            <td>
                                                <Button
                                                    size="sm"
                                                    variant="outline-primary"
                                                    className="me-2"
                                                    onClick={() => {
                                                        setEditing(p);
                                                        setFormData({ name: p.name, project_id: projectId });
                                                    }}
                                                >
                                                    <FontAwesomeIcon icon={faEdit} />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline-danger"
                                                    onClick={() => confirmDelete(p)}
                                                >
                                                    <FontAwesomeIcon icon={faTrash} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="text-center">
                                            Aucun produit trouvé
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}

                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            Page {page} / {totalPages}
                        </div>
                        <div className="d-flex gap-2">
                            <Button size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                                Préc.
                            </Button>
                            <Button size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                                Suiv.
                            </Button>
                            <Form.Select
                                size="sm"
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(parseInt(e.target.value));
                                    setPage(1);
                                }}
                            >
                                <option value={5}>5 / page</option>
                                <option value={10}>10 / page</option>
                                <option value={20}>20 / page</option>
                            </Form.Select>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>
                        Fermer
                    </Button>
                </Modal.Footer>
            </Modal>
            <CustomAlertModal
                show={showAlert}
                onCancel={handleCancelAlert}
                onConfirm={handleConfirmDelete}
                title="Confirmation de suppression"
                message={`Êtes-vous sûr de vouloir supprimer le type de produit "${productToDelete?.name}" ? Cette action est irréversible.`}
                confirmText="Supprimer"
                cancelText="Annuler"
                laodingText="Suppression"
                loading={loading}
                iconSize="medium"
            />
        </>
    );
}
