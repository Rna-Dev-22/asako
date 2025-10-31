import React, { useEffect, useState } from "react";
import productService from "services/productService";
import AdvancedFilterModal from "pages/catalogueClient/AdvancedFilterModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch, faSpinner, faFilter } from "@fortawesome/free-solid-svg-icons";
import {
    Container, Row, Col, Button, Form, InputGroup
} from "react-bootstrap";
import ProductLoader from "components/product/ProductLoader";
import "../../assets/styles/components/_searchproduct.scss"
import ProductCardCustom from "components/product/ProductCardCustom";
import "../../assets/styles/components/_catalogueView.scss";
import { useHistory } from 'react-router-dom';
import notifyService from "services/notifyService";
import CataLogueService from "services/catalogueService";
import { useCatalogue } from "routes/CatalogueContext";
import CataLogueService from "services/catalogueService";
import notifyService from "services/notifyService";
import PanierModal from "./PanierModal";

export default function CatalogueView({ idProjet, catalogueName }) {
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

    const handleClosePanierModal = () => setShowPanierModal(false);
    const handleShowPanierModal = () => setShowPanierModal(true);


    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            if (scrollY > 200) setShowFilters(false);
            else setShowFilters(true);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);


    useEffect(() => {
        fetchProducts();
        fetchProductTypes();
        setCatalogueGlobal(catalogueName);
        fetchProfilfirst();
    }, [idProjet]);

    useEffect(() => {
        fetchFilteredProducts({
            texte: query,
            prix_min: minPrice,
            prix_max: maxPrice,
            type_produits: selectedTypes
        });
    }, [query, minPrice, maxPrice, selectedTypes]);

    // Dans CatalogueView.jsx, ajoutez un nouvel useEffect

    useEffect(() => {
        // 1. Vérifier si un panier en attente existe
        const pendingCart = localStorage.getItem("pendingCart");

        if (pendingCart) {
            try {
                const parsedCart = JSON.parse(pendingCart);

                // 2. Charger les produits dans l'état
                setProductCommande(parsedCart);

                // 3. Mettre à jour le badge du panier
                setCartCount(parsedCart.length);

                // 4. Nettoyer le localStorage
                localStorage.removeItem("pendingCart");

                // Optionnel : Ouvrir le modal Panier directement après le chargement
                if (parsedCart.length > 0) {
                    // S'assurer que l'utilisateur est connecté avant d'ouvrir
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
    }, []); // S'exécute uniquement au montage du composant


    const fetchProfilfirst = async () => {
        try {
            const token = localStorage.getItem("asakoCustomTokenId");
            if (token == "" ) {
                return;
            }
            if (!token) {
                return;
            }
            let response = await CataLogueService.profil(history.push);
            setUserData(response.data.user);
            seGetProfil(true);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            seGetProfil(false);
            setUserData(null);
        }
    };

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
                type_produits: filtersOverride.type_produits !== undefined ? filtersOverride.type_produits : selectedTypes || []
            };

            const data = await productService.getProductItemFilter(idProjet, filtersToUse);
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur fetchFilteredProducts:", err);
        } finally {
            setLoading(false);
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

    const handleCheckboxChange = async (id) => {
        const newSelected = selectedTypes.includes(id)
            ? selectedTypes.filter((t) => t !== id)
            : [...selectedTypes, id];

        setSelectedTypes(newSelected);
        setFilters((prev) => ({ ...prev, types: newSelected }));

        await fetchFilteredProducts({
            type_produits: newSelected,
            texte: query,
            prix_min: minPrice,
            prix_max: maxPrice
        });
    };

    const clearSearch = () => {
        setQuery("");
        fetchFilteredProducts();
    };

    const fetchProfilPanier = async () => {
        try {
            const token = localStorage.getItem("asakoCustomTokenId");
            if (token == "") {
                notifyService.error("veillez connecter pour passer commande.");
                localStorage.setItem(
                    "pendingCart",
                    JSON.stringify(productCommande)
                );
                await new Promise(resolve => setTimeout(resolve, 2000));
                history.push(`/catalogue-profil/Login`);
                return false;
            }
            if (!token) {
                notifyService.error("veillez connecter pour passer commande.");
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
        console.log("panier est :",productCommande);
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
        await fetchProducts();
        sethasActiveFilters(false);
    };

    const toLogin = () => {
        history.push(`/catalogue-profil/Login`);
    }

    const toProfil = () => {
        history.push(`/catalogue-profil`);
    }

    return (
        <div className={`catalogue-container mx-3 ${showFilters ? "filters-visible" : "filters-hidden"}`}>
            <div
                className={`filter-header ${showFilters ? "visible" : ""}`}
            >
                <div className="floating-buttons mt-3 mb-3">
                    <Button
                        className="asako-btn asako-btn-primary d-flex justify-content-between align-items-center btn-masquer"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        {showFilters ? (
                            <>
                                <span>Masquer le filtre</span>
                                <i className="bi bi-chevron-up"></i>
                            </>
                        ) : (
                            <>
                                <span>Afficher le filtre</span>
                                <i className="bi bi-chevron-down"></i>
                            </>
                        )}
                    </Button>

                    {getProfil && userData ? (
                        <Button
                            className="asako-btn asako-btn-primary-reverse d-flex align-items-center justify-content-center btn-connexion"
                            onClick={toProfil}
                        >
                            <i className="bi bi-person me-2" />
                            <span>
                                {userData.first_name || 'Profil'}
                            </span>
                        </Button>
                    ) : (
                        <Button
                            className="asako-btn asako-btn-primary-reverse d-flex align-items-center justify-content-center btn-connexion"
                            onClick={toLogin}
                        >
                            <i className="bi bi-person me-2" />
                            <span>Connexion</span>
                        </Button>
                    )}

                    <Button 
                        className="asako-btn asako-btn-primary d-flex align-items-center justify-content-center position-relative btn-panier"
                        onClick={handelPanier}
                    >
                        <i className="bi bi-cart3 me-2" />
                        <span>Panier</span>
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </Button>
                </div>


                {showFilters && (
                    <>
                        <div className="bg-white pt-3 mb-2 px-3 border border-2 rounded ">
                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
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
                            <div className="product-type-scroll align-items-center">
                                <div className="product-type-row">
                                    {productTypes.map((type) => (
                                        <div key={type.id} className="product-type-col">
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
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="products-search-box">
                                <div className="products-search-wrapper">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Rechercher par désignation ou description..."
                                        value={query}
                                        onChange={(e) => {
                                            handleSearchChange(e.target.value);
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
                            <div className="d-flex align-items-center filtermood">
                                <Button
                                    className="asako-btn asako-btn-primary d-flex align-items-center gap-2 btn-filtre-avance"
                                    onClick={() => setShowAdvanced(true)}
                                >
                                    <FontAwesomeIcon icon={faFilter} />
                                    <span>Filtre avancé</span>
                                </Button>

                                {hasActiveFilters && (
                                    <Button
                                        className="asako-btn asako-btn-primary-reverse d-flex align-items-center gap-2 btn-filtre-avance"
                                        onClick={clearFilters}
                                    >
                                        <FontAwesomeIcon icon={faTimes} />
                                        <span>Annuler les filtres</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </>
                )}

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
                        <div className="alert alert-info no-product-message">Aucun produit trouvé</div>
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
                                        key={prod.id}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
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
            />

        </div>
    );
}



