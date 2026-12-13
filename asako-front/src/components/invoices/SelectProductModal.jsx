import React, { useEffect, useState, useCallback } from "react";
import { Modal, Button, Form, Table, InputGroup, Spinner } from "react-bootstrap";
import productService from "services/productService";
import { formatMGA } from "utils/NumberFormatter";

export default function SelectProductModal({ show, onHide, projectId, onSelectProduct }) {
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);
    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");

    useEffect(() => {
        const timer = setTimeout(
            () => setDebouncedQuery(query.trim().toLowerCase()),
            500
        );
        return () => clearTimeout(timer);
    }, [query]);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            let data = [];
            if (debouncedQuery) {
                data = await productService.getProductItemFilterByprojectId(
                    projectId,
                    debouncedQuery
                );
            } else {
                data = await productService.getProductitembyidproject(projectId);
            }
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur lors du chargement des produits:", err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [debouncedQuery, projectId]);

    useEffect(() => {
        if (show && projectId) {
            fetchProducts();
        }
    }, [show, projectId, debouncedQuery, fetchProducts]);

    const handleSelectProduct = (product) => {
        if (onSelectProduct) {
            onSelectProduct({
                id: product.id,
                designation: product.designation || product.name,
                unit_price: product.prix_vente || 0,
                quantity: 1,
                code: product.id
            });
        }
        handleClose();
    };

    const handleClose = () => {
        setQuery("");
        setDebouncedQuery("");
        onHide();
    };

    return (
        <Modal 
              show={show} 
              size="xl" 
              centered 
              dialogClassName="asako__modal product-modal" 
            >
            <Modal.Header>
                <Modal.Title>
                    Sélectionner un produit
                </Modal.Title>
                <i
                    className="bi bi-x-lg close-icon"
                    style={{ cursor: "pointer" }}
                    onClick={handleClose}
                ></i>
            </Modal.Header>

            <Modal.Body>
                {/* Barre de recherche */}
                <InputGroup className="mb-3">
                    <InputGroup.Text>
                        <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control
                        placeholder="Rechercher par désignation, code ou description..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                        <Button
                            variant="outline-secondary"
                            onClick={() => setQuery("")}
                        >
                            <i className="bi bi-x"></i>
                        </Button>
                    )}
                </InputGroup>

                {/* Liste des produits */}
                {loading ? (
                    <div className="text-center py-4">
                        <Spinner animation="border" />
                        <p className="mt-2">Chargement des produits...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="alert alert-info text-center">
                        <i className="bi bi-info-circle me-2"></i>
                        Aucun produit trouvé
                    </div>
                ) : (
                    <Table hover responsive className="mb-0">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Désignation</th>
                                <th className="text-end">Prix unitaire (Ar)</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <td className="fw-bold">#{product.id}</td>
                                    <td className="text-center">
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: product.designation || product.name || "N/A",
                                            }}
                                        />
                                    </td>
                                    <td className="text-right">
                                        {product.prix_vente != null
                                            ? `${formatMGA(product.prix_vente)}`
                                            : "N/A"}
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            size="sm"
                                            variant="primary"
                                            onClick={() => handleSelectProduct(product)}
                                        >
                                            <i className="bi bi-check-circle me-1"></i>
                                            Sélectionner
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Modal.Body>
        </Modal>
    );
}
