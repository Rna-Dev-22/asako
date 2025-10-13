import React, { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import productService from "../../services/productService";

export default function AdvancedFilterModal({ show, onHide, onApply, idProjet }) {
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [queryTypeProduct, setQueryTypeProduct] = useState("");
    const [productTypes, setProductTypes] = useState([]);

    let searchTimeout;

    // Charger les types au montage
    useEffect(() => {
        if (show) {
            fetchProductTypes();
        }
    }, [show, idProjet]);

    // --- Récupération des types de produits valides ---
    const fetchProductTypes = async () => {
        try {
            const data = await productService.getProductValideByProject(idProjet);
            setProductTypes(data);
        } catch (err) {
            console.error("Erreur fetchProductTypes:", err);
        }
    };

    // --- Recherche filtrée sur les types ---
    const handleSearch = (value) => {
        setQueryTypeProduct(value);
        clearTimeout(searchTimeout);

        searchTimeout = setTimeout(async () => {
            if (value.trim() === "") {
                fetchProductTypes();
                return;
            }
            try {
                const data = await productService.getProductsFilterByprojectId(idProjet, value);
                setProductTypes(data);
            } catch (err) {
                console.error("Erreur lors de la recherche :", err);
            }
        }, 400);
    };

    const clearSearchTypeProduct = () => {
        setQueryTypeProduct("");
        fetchProductTypes();
    };

    const handleCheckboxChange = (id) => {
        setSelectedTypes((prev) =>
            prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
        );
    };

    const clearSearch = () => {
        setSearchText("");
    };

    const handleApply = () => {
        onApply({
            minPrice,
            maxPrice,
            types: selectedTypes,
            search: searchText,
        });
        onHide();
    };

    return (
        <Modal show={show} onHide={onHide} centered >
            <Modal.Header className="text-white">
                <Modal.Title>Filtre avancé</Modal.Title>
                <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={onHide}></i>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <div className="products-search-box w-100 mb-3">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par désignation ou description..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />

                            {searchText.length === 0 && (
                                <i className="bi bi-search search-icon" />
                            )}

                            {searchText.length > 0 && (
                                <button
                                    className="clear-search-btn"
                                >
                                    <i className="bi bi-x clear-icon" onClick={clearSearch} />
                                </button>
                            )}
                        </div>
                    </div>

                    <Form.Group className="bg-white pt-3 mb-3 border align-items-center border-2 rounded">
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mx-3">
                            <Form.Label>Types de produit</Form.Label>
                            <div className="products-search-box w-100">
                                <div className="products-search-wrapper d-flex align-items-center">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Rechercher un type de produit..."
                                        value={queryTypeProduct}
                                        onChange={(e) => handleSearch(e.target.value)}
                                    />
                                    {queryTypeProduct.length === 0 && (
                                        <i className="bi bi-search search-icon ms-2" />
                                    )}
                                    {queryTypeProduct.length > 0 && (
                                        <button
                                            className="clear-search-btn ms-2 btn btn-light"
                                            onClick={clearSearchTypeProduct}
                                            type="button"
                                        >
                                            <i className="bi bi-x clear-icon" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="mx-3 overflow-auto product-types-wrapper ">
                            <div className="d-flex flex-nowrap ">
                                {Array.from({ length: Math.ceil(productTypes.length / 3) }).map((_, colIndex) => (
                                    <div key={colIndex} className="d-flex flex-column flex-shrink-0 w-50">
                                        {productTypes
                                            .slice(colIndex * 3, colIndex * 3 + 3)
                                            .map((type) => (
                                                <Form.Check
                                                    key={type.id}
                                                    type="checkbox"
                                                    id={`type-${type.id}`}
                                                    label={type.name}
                                                    checked={selectedTypes.includes(type.id)}
                                                    onChange={() => handleCheckboxChange(type.id)}
                                                    className="mb-2 w-100"
                                                />
                                            ))}
                                    </div>
                                ))}
                            </div>
                        </div>


                    </Form.Group>

                    <div className="row">
                        <div className="col mb-2">
                            <Form.Label>Prix minimum</Form.Label>
                            <Form.Control
                                type="number"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                placeholder="Prix minimum"
                            />
                        </div>
                        <div className="col mb-2">
                            <Form.Label>Prix maximum</Form.Label>
                            <Form.Control
                                type="number"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                placeholder="Prix maximum"
                            />
                        </div>
                    </div>
                    
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Annuler
                </Button>
                <Button className="asako-btn asako-btn-primary" onClick={handleApply}>
                    Appliquer le filtre
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
