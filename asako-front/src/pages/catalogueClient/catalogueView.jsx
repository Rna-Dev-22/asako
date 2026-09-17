import React, { useEffect, useState } from "react";
import productService from "services/productService";
import AdvancedFilterModal from "pages/catalogueClient/AdvancedFilterModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch, faSpinner, faFilter, faBars  } from "@fortawesome/free-solid-svg-icons";
import {
    Container, Row, Col, Button, Form, InputGroup, Offcanvas
} from "react-bootstrap";
import ProductLoader from "components/product/ProductLoader";
import "../../assets/styles/components/_searchproduct.scss"
import ProductCardCustom from "components/product/ProductCardCustom";
import "../../assets/styles/components/_catalogueView.scss";
import { useHistory } from 'react-router-dom';
import CataLogueService from "services/catalogueService";
import notifyService from "services/notifyService";
import { useCatalogue } from "routes/CatalogueContext";
import PanierModal from "./PanierModal";
import utilService from "services/utilService";

export default function CatalogueView({ idProjet, catalogueName ,show_oos }) {
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const { catalogueGlobal, setCatalogueGlobal } = useCatalogue();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [query, setQuery] = useState("");
    const [selectedTypes, setSelectedTypes] = useState([]);
    const [filters, setFilters] = useState(null);

    const [productTypes, setProductTypes] = useState([]);

    const [showAdvanced, setShowAdvanced] = useState(false);
    const [hasActiveFilters, sethasActiveFilters] = useState(false);

    const [queryTypeProduct, setQueryTypeProduct] = useState("");
    let searchTimeout;

    const [cartCount, setCartCount] = useState(0);
    const [productCommande, setProductCommande] = useState([]);

    const [showFilters, setShowFilters] = useState(true);
    const history = useHistory();

    const [getProfil, seGetProfil] = useState(false);
    const [userData, setUserData] = useState(null);
    const [showPanierModal, setShowPanierModal] = useState(false);

    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const handleClosePanierModal = () => setShowPanierModal(false);
    const handleShowPanierModal = () => setShowPanierModal(true);

    const falseShowOos=0;
    const minNumberstock=1;

    useEffect(() => {
        fetchProducts();
        fetchProductTypes();
        setCatalogueGlobal(catalogueName);
        fetchProfil();
        fetchProfilfirst();
        setSelectedTypes(["tous"]);
    }, [idProjet]);

    
    useEffect(() => {
        fetchFilteredProducts({
            texte: query,
            prix_min: minPrice,
            prix_max: maxPrice,
            type_produits: selectedTypes
        });
    }, [query, minPrice, maxPrice, selectedTypes]);


    const fetchProfil = async () => {
        try {
            const token = localStorage.getItem("asakoCustomTokenId");
            if (!token) {
                throw new Error("Token introuvable dans le localStorage");
            }
            if (token == "" ) {
                throw new Error("Token introuvable dans le localStorage");

            if (!token) {
                notifyService.error("veillez connecter pour passer commander.");
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            let response = await CataLogueService.profil(history.push);
            setUserData(response.data.user);
            seGetProfil(true);
        }} catch (err) {
            console.error("Erreur fetchProfil:", err);
            seGetProfil(false);
            setUserData(null);
        }
    };
    
    useEffect(() => {
        const pendingCart = localStorage.getItem("pendingCart");

        if (pendingCart) {
            try {
                const parsedCart = JSON.parse(pendingCart);
                setProductCommande(parsedCart);

                setCartCount(parsedCart.length);

                localStorage.removeItem("pendingCart");

                if (parsedCart.length > 0) {
                    const token = localStorage.getItem("asakoCustomTokenId");
                    if (token) {
                        handleShowPanierModal();
                    }
                }

            } catch (e) {
                console.error("Erreur lors de la récupération du panier en attente:", e);
                localStorage.removeItem("pendingCart");
            }
        }
    }, []); 

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let data = await productService.getProductitembyidproject(idProjet);
            if (show_oos == falseShowOos) {
                data = utilService.filterByMinValue(data, "nombre", minNumberstock);
            }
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
            setProductTypes(data);
        } catch (err) {
            console.error("Erreur fetchProductTypes:", err);
        }
    };


    const fetchFilteredProducts = async (filtersOverride = {}) => {
        setLoading(true);
        try {
            const filtersToUse = {
                texte: filtersOverride.texte !== undefined ? filtersOverride.texte : query || '',
                prix_min: filtersOverride.prix_min !== undefined ? filtersOverride.prix_min : minPrice || 0,
                prix_max: filtersOverride.prix_max !== undefined ? filtersOverride.prix_max : maxPrice || 100000000,
                type_produits: (filtersOverride.type_produits !== undefined ? filtersOverride.type_produits : selectedTypes)
                    .includes("tous")
                    ? []
                    : selectedTypes
            };

            let data = await productService.getProductItemFilter(idProjet, filtersToUse);
            if (show_oos == falseShowOos) {
                data = utilService.filterByMinValue(data, "nombre", minNumberstock);
            }
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur fetchFilteredProducts:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchProfilfirst = async () => {
        try {
            const token = localStorage.getItem("asakoCustomTokenId");
            if (!token || token === "") return;

            let response = await CataLogueService.profil(() => { });
            setUserData(response.data.user);
            seGetProfil(true);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("asakoCustomTokenId");
                seGetProfil(false);
            } else {
                console.error("Erreur fetchProfil:", err);
            }
        }
    };

    const totalCount = products.length;

    const handleSearchChange = async (value) => {
        setQuery(value);
        await fetchFilteredProducts({
            texte: value,
            prix_min: minPrice,
            prix_max: maxPrice,
            type_produits: selectedTypes
        });
    };

    const handleApplyFilters = async (filters) => {
        setFilters(filters);
        setQuery(filters.search);
        setSelectedTypes(filters.types);
        setMinPrice(filters.minPrice);
        setMaxPrice(filters.maxPrice);
        await fetchFilteredProducts();
    };

    const handleCheckboxChange = (id) => {
        if (id === "tous") {
            setSelectedTypes(["tous"]);
            setFilters((prev) => ({ ...prev, types: ["tous"] }));
            return;
        }
        let newSelected;

        if (selectedTypes.includes(id)) {
            newSelected = selectedTypes.filter((t) => t !== id);
        } else {
            newSelected = [...selectedTypes.filter((t) => t !== "tous"), id];
        }
        if (newSelected.length === 0) {
            newSelected = ["tous"];
        }
        setSelectedTypes(newSelected);
        setFilters((prev) => ({ ...prev, types: newSelected }));
    };

    const clearSearch = () => {
        setQuery("");
        fetchFilteredProducts();
    };

    const fetchProfilPanier = async () => {
        try {
            const token = localStorage.getItem("asakoCustomTokenId");
            if (token == "") {
                notifyService.error("Pour passer une commande, veuillez vous connecter");
                localStorage.setItem(
                    "pendingCart",
                    JSON.stringify(productCommande)
                );
                await new Promise(resolve => setTimeout(resolve, 2000));
                history.push(`/catalogue-profil/Login`);
                return false;
            }
            if (!token) {
                notifyService.error("Pour passer une commande, veuillez vous connecter");
                localStorage.setItem(
                    "pendingCart",
                    JSON.stringify(productCommande)
                );
                await new Promise(resolve => setTimeout(resolve, 2000));
                history.push(`/catalogue-profil/Login`);
                return false;
            }
            let response = await CataLogueService.profil(history.push);
            setUserData(response.data.user);
            seGetProfil(true);
            return true;
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            localStorage.setItem("pendingCart", JSON.stringify(productCommande));
            seGetProfil(false);
            setUserData(null);
            await new Promise(resolve => setTimeout(resolve, 1500));
            return false;
        }
    };

    const handelPanier = async () => {
        const isAuthenticated = await fetchProfilPanier();
        if (isAuthenticated) {
            handleShowPanierModal();
        }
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
        setQueryTypeProduct("");
        fetchProductTypes();
    };

    const clearFilters = async () => {
        setQuery("");
        setMinPrice("");
        setMaxPrice("");
        setSelectedTypes([]);
        setFilters(null);
        setSelectedTypes(["tous"]);
        await fetchProducts();
        sethasActiveFilters(false);
    };

    const toLogin = () => {
        history.push(`/catalogue-profil/Login`);
    }

    const toProfil = () => {
        history.push(`/catalogue-profil`);
    }


    const renderProductTypeFilters = () => (
        <div className={`product-type-sidebar p-3 mb-3 bg-light rounded shadow-sm`}>
            <h5 className="mb-3">Types de produits</h5>
            <div className="products-search-box w-100">
                <div className="products-search-wrapper w-100">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Type de produit..."
                        value={queryTypeProduct}
                        onChange={(e) => {
                            handleSearch(e.target.value);
                        }}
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
            <div className="product-types-list">
                <Form.Check
                    type="checkbox"
                    id="type-tous"
                    label="Tous"
                    checked={selectedTypes.includes("tous")}
                    onChange={() => handleCheckboxChange("tous")}
                    className="mb-2 fw-bold"
                />

                {productTypes.map((type) => (
                    <Form.Check
                        key={type.id}
                        type="checkbox"
                        id={`type-${type.id}`}
                        label={type.name}
                        checked={selectedTypes.includes(type.id) && !selectedTypes.includes("tous")}
                        onChange={() => handleCheckboxChange(type.id)}
                        className="mb-2"
                    />
                ))}

                {loading && (
                    <div className="text-center py-2">
                        <FontAwesomeIcon icon={faSpinner} spin />
                    </div>
                )}
                {productTypes.length === 0 && !loading && (
                    <p className="text-muted small">Aucun type trouvé.</p>
                )}
            </div>

        </div>
    );
    
    return (
        <div className="catalogue-container">
            <div className="catalogue-topbar">
                <div className="catalogue-topbar__search">
                    <div className="products-search-box w-100">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par désignation ou description..."
                                value={query}
                                onChange={(e) => handleSearchChange(e.target.value)}
                            />
                            {query.length === 0 && <i className="bi bi-search search-icon" />}
                            {query.length > 0 && (
                                <button className="clear-search-btn" onClick={clearSearch}>
                                    <i className="bi bi-x clear-icon" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="catalogue-topbar__actions">
                    <Button
                        className="asako-btn asako-btn-primary-reverse d-flex align-items-center justify-content-center btn-burger d-lg-none"
                        onClick={() => setShowMobileFilters(true)}
                        aria-label="Ouvrir les types de produits"
                    >
                        <FontAwesomeIcon icon={faBars} />
                    </Button>

                    <Button
                        className="asako-btn asako-btn-primary-reverse d-flex align-items-center btn-filtre-avance"
                        onClick={() => setShowAdvanced(true)}
                    >
                        <FontAwesomeIcon icon={faFilter} className="mr-2"/>
                        <span className="d-none d-md-inline">Filtre avancé</span>
                    </Button>

                    {hasActiveFilters && (
                        <Button
                            className="asako-btn asako-btn-primary-reverse d-flex align-items-center btn-filtre-avance"
                            onClick={clearFilters}
                        >
                            <FontAwesomeIcon icon={faTimes} className="mr-2"/>
                            <span className="d-none d-md-inline">Annuler</span>
                        </Button>
                    )}

                    <div className="catalogue-topbar__divider d-none d-md-block" />

                    {getProfil && userData ? (
                        <Button className="asako-btn asako-btn-primary-reverse d-flex align-items-center btn-connexion" onClick={toProfil}>
                            <i className="bi bi-person me-2" />
                            <span className="d-none d-md-inline">{userData.last_name || "Profil"}</span>
                        </Button>
                    ) : (
                        <Button className="asako-btn asako-btn-primary-reverse d-flex align-items-center btn-connexion" onClick={toLogin}>
                            <i className="bi bi-person me-2" />
                            <span className="d-none d-md-inline">Connexion</span>
                        </Button>
                    )}

                    <Button
                        className="asako-btn asako-btn-primary-reverse d-flex align-items-center position-relative btn-panier"
                        onClick={handelPanier}
                    >
                        <i className="bi bi-cart3 me-2" />
                        <span className="d-none d-md-inline">Panier</span>
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </Button>
                </div>
            </div>

            <div className="catalogue-body">
                <div className="catalogue-sidebar-col d-none d-lg-block">
                    {renderProductTypeFilters()}
                </div>

                <div className="catalogue-content-col">
                    {loading ? (
                        <div className="product-list-container">
                            <ProductLoader />
                            <ProductLoader />
                            <ProductLoader />
                        </div>
                    ) : totalCount === 0 ? (
                        <div className="alert alert-info no-product-message">Aucun produit trouvé.</div>
                    ) : (
                        <div className="product-list-container">
                            {products.map((prod) => (
                                <div className="product-item" key={prod.id}>
                                    <ProductCardCustom
                                        product={prod}
                                        setCartCount={setCartCount}
                                        cartCount={cartCount}
                                        setProductCommande={setProductCommande}
                                        productCommande={productCommande}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Offcanvas
                show={showMobileFilters}
                onHide={() => setShowMobileFilters(false)}
                placement="start"
                className="catalogue-offcanvas d-lg-none"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>Types de produits</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    {renderProductTypeFilters()}
                </Offcanvas.Body>
            </Offcanvas>

            <AdvancedFilterModal
                show={showAdvanced}
                onHide={() => setShowAdvanced(false)}
                onApply={(filters) => handleApplyFilters(filters)}
                idProjet={idProjet}
                sethasActiveFilters={sethasActiveFilters}
            />

            <PanierModal
                show={showPanierModal}
                handleClose={handleClosePanierModal}
                productCommande={productCommande}
                setProductCommande={setProductCommande}
                loading={loading}
                setLoading={setLoading}
                setCartCount={setCartCount}
                idProjet={idProjet}
                fetchProducts={fetchProducts}
            />
        </div>
    );
}


