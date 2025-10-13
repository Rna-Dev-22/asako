import React, { useEffect, useState } from "react";
import productService from "services/productService";
import ProductCard from "components/product/ProductCard";
import AdvancedFilterModal from "pages/catalogueClient/AdvancedFilterModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch, faSpinner, faFilter } from "@fortawesome/free-solid-svg-icons";
import {
    Container, Row, Col, Button, Form, InputGroup
} from "react-bootstrap";
import ProductLoader from "components/product/ProductLoader";
import "../../assets/styles/components/_searchproduct.scss"

export default function CatalogueView({ idProjet, catalogueName, projectName }) {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [query, setQuery] = useState("");
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [filters, setFilters] = useState(null);

    const [productTypes, setProductTypes] = useState([]);

    const [showAdvanced, setShowAdvanced] = useState(false);

    const [queryTypeProduct, setQueryTypeProduct] = useState("");
    let searchTimeout;

    useEffect(() => {
        fetchProducts();
        fetchProductTypes();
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

    const fetchProductTypes = async () => {
        try {
            const data = await productService.getProductValideByProject(idProjet);
            console.log(data);
            setProductTypes(data);
        } catch (err) {
            console.error("Erreur fetchProductTypes:", err);
        }
    };

    const filtered = products.filter((prod) => {
        const textMatch =
            !query ||
            prod.designation?.toLowerCase().includes(query.toLowerCase()) ||
            prod.description?.toLowerCase().includes(query.toLowerCase());

        const typeMatch =
            selectedTypes.length === 0 || selectedTypes.includes(prod.type_id);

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

    const handleCheckboxChange = (id) => {
        setSelectedTypes((prev) =>
            prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
        );
    };

    const clearSearch = () => {
        setQuery("");
        fetchProducts();
    };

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
        }, 500);
    };

    const clearSearchTypeProduct = () => {
        setQuery("");
        fetchProductTypes();
    };

    return (
        <div className="mx-3 my-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="products-search-box">
                    <div className="products-search-wrapper">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Rechercher par désignation ou description..."
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                            }}
                        />

                        {query.length === 0 && (
                            <i className="bi bi-search search-icon" />
                        )}

                        {query.length > 0 && (
                            <button
                                className="clear-search-btn"
                            >
                                <i className="bi bi-x clear-icon" onClick={clearSearch} />
                            </button>
                        )}
                    </div>
                </div>
                <Button  className="asako-btn asako-btn-primary d-flex align-items-center gap-2" onClick={() => setShowAdvanced(true)}>
                    <FontAwesomeIcon icon={faFilter} /> 
                    <span>Filtre avancé</span>
                </Button>
            </div>

            <div className="bg-white pt-3 mb-3 border border-2 rounded">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mx-3">
                    <strong>Types de produit :</strong>
                    <div className="products-search-box">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher un type de produit ..."
                                value={queryTypeProduct}
                                onChange={(e) => handleSearch(e.target.value)}
                            />

                            {queryTypeProduct.length === 0 && (
                                <i className="bi bi-search search-icon" />
                            )}

                            {queryTypeProduct.length > 0 && (
                                <button
                                    className="clear-search-btn"
                                >
                                    <i className="bi bi-x clear-icon" onClick={clearSearchTypeProduct} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                <div className="overflow-auto mx-3 mb-3 align-items-center">
                        <div className="row row-cols-4 g-4 flex-nowrap">
                            {productTypes.map((type) => (
                                <div key={type.id} className="col">
                                    <Form.Check
                                        type="checkbox"
                                        id={`type-${type.id}`}
                                        label={type.name}
                                        checked={selectedTypes.includes(type.id)}
                                        onChange={() => handleCheckboxChange(type.id)}
                                        className="custom-type-checkbox"
                                    />
                                </div>
                            ))}
                        
                    </div>
                </div>
            </div>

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
                            {filtered.map((prod) => (
                                <Col key={prod.id}>
                                    <ProductCard product={prod} />
                                </Col>
                            ))}
                        </Row>
                    )}
                </>
            )}
            <AdvancedFilterModal
                show={showAdvanced}
                onHide={() => setShowAdvanced(false)}
                onApply={(filters) => setFilters(filters)}
                idProjet={idProjet}
            />
        </div>
    );
}
