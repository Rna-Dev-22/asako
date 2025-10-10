
import React, { useEffect, useState } from "react";
import productService from "services/productService";
import projectService from "services/projectService";
import ProductCard from "components/product/ProductCard";
import AdvancedFilterModal from "pages/catalogueClient/AdvancedFilterModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch, faSpinner, faFilter } from "@fortawesome/free-solid-svg-icons";
import {
    Container, Row, Col, Button, Form, InputGroup
} from "react-bootstrap";
import ProductLoader from "components/product/ProductLoader";
import "../../../assets/styles/components/_searchproduct.scss";

export default function CatalogueView({ idProjet, catalogueName, projectName }) {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [query, setQuery] = useState("");
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [filters, setFilters] = useState(null);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [showAdvanced, setShowAdvanced] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchProjectName();
    }, [idProjet]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let data = await productService.getProductitembyidproject(idProjet);
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur fetchProducts:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectName = async () => {
        try {
            const projectData = await projectService.getProjectById(idProjet);
        } catch (err) {
            console.error("Erreur fetchProjectName:", err);
        }
    };

    // 🔎 Application des filtres (texte, type, prix)
    const filtered = products.filter((prod) => {
        const textMatch =
            !query ||
            prod.designation?.toLowerCase().includes(query.toLowerCase()) ||
            prod.description?.toLowerCase().includes(query.toLowerCase());

        const typeMatch =
            selectedTypes.length === 0 || selectedTypes.includes(prod.type);

        const advancedMatch = filters
            ? (!filters.search ||
                prod.designation?.toLowerCase().includes(filters.search.toLowerCase()) ||
                prod.description?.toLowerCase().includes(filters.search.toLowerCase())) &&
            (!filters.types.length || filters.types.includes(prod.type)) &&
            (!filters.minPrice || prod.price >= parseFloat(filters.minPrice)) &&
            (!filters.maxPrice || prod.price <= parseFloat(filters.maxPrice))
            : true;

        return textMatch && typeMatch && advancedMatch;
    });

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const startIndex = (page - 1) * pageSize;
    const currentItems = filtered.slice(startIndex, startIndex + pageSize);

    const handleCheckboxChange = (type) => {
        setSelectedTypes((prev) =>
            prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
        );
    };

    return (
        <Container className="mt-4">
            {/* Recherche + bouton filtre avancé */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <InputGroup className="w-50">
                    <InputGroup.Text>
                        {loading ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faSearch} />}
                    </InputGroup.Text>
                    <Form.Control
                        placeholder="Rechercher..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <Button variant="outline-secondary" onClick={() => setQuery("")}>
                        <FontAwesomeIcon icon={faTimes} />
                    </Button>
                </InputGroup>
                <div className="products-search-box">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par désignation ou description..."
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setPage(1);
                                }}
                            />

                            {query.length === 0 && (
                                <i className="bi bi-search search-icon" />
                            )}

                            {query.length > 0 && (
                                <button
                                    className="clear-search-btn"
                                >
                                    <i className="bi bi-x clear-icon" />
                                </button>
                            )}
                        </div>
                    </div>

                <Button variant="outline-primary" onClick={() => setShowAdvanced(true)}>
                    <FontAwesomeIcon icon={faFilter} /> Filtre avancé
                </Button>
            </div>

            {/* Liste des types (checkbox) */}
            <div className="mb-3">
                <strong>Types :</strong>
                {["Tee-shirt", "Sweat", "Casquette"].map((type) => (
                    <Form.Check
                        inline
                        key={type}
                        label={type}
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => handleCheckboxChange(type)}
                    />
                ))}
            </div>

            {/* Résultats */}
            {loading ? (
                <Row>
                    <Col md={3}><ProductLoader /></Col>
                    <Col md={3}><ProductLoader /></Col>
                    <Col md={3}><ProductLoader /></Col>
                </Row>
            ) : (
                <>
                    {totalCount === 0 ? (
                        <div className="alert alert-info">Aucun produit trouvé.</div>
                    ) : (
                        <Row xs={1} md={2} lg={3} className="g-3">
                            {currentItems.map((prod) => (
                                <Col key={prod.id}>
                                    <ProductCard product={prod} />
                                </Col>
                            ))}
                        </Row>
                    )}
                </>
            )}

            {/* Modal filtre avancé */}
            <AdvancedFilterModal
                show={showAdvanced}
                onHide={() => setShowAdvanced(false)}
                onApply={(filters) => setFilters(filters)}
                productTypes={["Tee-shirt", "Sweat", "Casquette"]}
            />
        </Container>
    );
}
