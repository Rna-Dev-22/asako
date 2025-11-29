import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import productService from "services/productService";
import projectService from "services/projectService";
import ProductCard from "components/product/ProductCard";
import AddProductModal from "components/product/AddProductModal";
import EditProductModal from "components/product/EditProductModal";
import DeleteProductModal from "components/product/DeleteProductModal";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import {
    Container,
    Row,
    Col,
    Button,
    Form,
    InputGroup,
    Pagination
} from "react-bootstrap";
import ProductModal from "components/product/ProductModal";
import ProductLoader from "components/product/ProductLoader";
import "../../../assets/styles/components/_searchproduct.scss";

export default function ProductPage() {
    const { projectId } = useParams();
    const [projectName, setProjectName] = useState(null);

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [showAdd, setShowAdd] = useState(false);
    const [showModal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [filtered, setFiltered] = useState([]);
    const [activeCatalogue, setActivateCatalogue] = useState(false);
    const [catalogueName, setCatalogueName] = useState("");
    const catalogueActive = 1;

    const history = useHistory();

    useEffect(() => {
        const t = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 2000);
        return () => clearTimeout(t);
    }, [query]);

    useEffect(() => {
        if (projectId) {
            projectService.getCatalogueBool(projectId)
                .then(result => setActivateCatalogue(result.an_bolean_catalogue))
                .catch(err => console.error(err));
            projectService.getCatalogueName(projectId)
                .then(result => {
                    if (result && result) {
                        setCatalogueName(result);
                    }
                })
                .catch(err => console.error(err));
        }
    }, [projectId]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let data = [];
            if (productService.getProductitembyidproject(projectId)) {
                data = await productService.getProductitembyidproject(projectId);
            }
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur fetchProducts:", err);
            alert("Erreur lors de la récupération des produits");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!projectId) return;
        fetchProducts();
        fetchProjectName(projectId);
    }, [projectId]);

    const fetchProjectName = async (projectId) => {
        try {
            const projectData = await projectService.getProjectById(projectId);
            setProjectName(projectData.name);
        } catch (err) {
            console.error("Erreur fetchProjectName:", err);
        }
    };

    const fetchFiltered = async () => {
        setLoading(true);
        try {
            let data = [];
            const q = debouncedQuery.trim();
            if (!q) {
                data = await productService.getProductitembyidproject(projectId);
            } else {
                data = await productService.getProductItemFilterByprojectId(projectId, debouncedQuery);
            }
            setFiltered(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Erreur fetchFiltered:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) fetchFiltered();
    }, [debouncedQuery, projectId]);

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    useEffect(() => {
        if (page > totalPages) setPage(1);
    }, [totalPages, debouncedQuery, pageSize]);

    const startIndex = (page - 1) * pageSize;
    const currentItems = filtered.slice(startIndex, startIndex + pageSize);

    const handlePageClick = (p) => {
        if (p < 1 || p > totalPages) return;
        setPage(p);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handlePageSizeChange = (e) => {
        setPageSize(parseInt(e.target.value, 10));
        setPage(1);
    };

    const paginationRange = () => {
        const maxButtons = 7;
        const pages = [];
        if (totalPages <= maxButtons) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            let start = Math.max(1, page - 3);
            let end = Math.min(totalPages, page + 3);
            if (start === 1) end = Math.min(totalPages, maxButtons);
            if (end === totalPages) start = Math.max(1, totalPages - (maxButtons - 1));
            for (let i = start; i <= end; i++) pages.push(i);
        }
        return pages;
    };

    const handleAdded = () => {
        setShowAdd(false);
        fetchFiltered();
    };

    const handleUpdated = () => {
        setEditing(null);
        fetchFiltered();
    };

    const handleDeleted = () => {
        setDeleting(null);
        fetchFiltered();
    };

    const closeProjectModal = () => {
        setModal(false);
        fetchFiltered();
    };

    const simpleCloseModal = () => {
        setModal(false);
    }

    const handelCatalogue = () => {
        const baseUrl = window.location.origin;
        const url = `${baseUrl}/catalogue/${catalogueName}`;
        window.open(url, '_blank');
    }

    return (
        <>
            <div className="w-100">
                <div className="d-flex flex-column mb-2">
                    {activeCatalogue === catalogueActive && (
                        <Button
                            className="asako-btn asako-btn-primary w-100 mb-2"
                            title="Voir le catalogue"
                            onClick={handelCatalogue}
                        >
                            Voir le catalogue
                        </Button>
                    )}
                    <Button
                        className="asako-btn asako-btn-primary w-100"
                        onClick={() => setModal(true)}
                        title="Gestion de type de produit"
                    >
                        Gestion de type de produit
                    </Button>
                </div>
                <div className="d-flex justify-content-between align-items-center ">
                    <h3>Produits</h3>
                    <Button
                        className="asako-btn asako-btn-primary"
                        onClick={() => setShowAdd(true)}
                        title="Ajouter un nouveau produit"
                    >
                        Ajouter un produit
                    </Button>
                </div>
                <div className="mb-3 d-flex justify-content-between align-items-center">
                    <div className="products-search-box">
                        <div className="products-search-wrapper">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par désignation ou description..."
                                value={query}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setQuery(value);
                                    setPage(1);
                                    if (value.trim() !== "") {
                                        setLoading(true);
                                    }
                                }}
                            />

                            {query.length === 0 && (
                                <i className="bi bi-search search-icon" />
                            )}

                            {query.length > 0 && (
                                <button
                                    className="clear-search-btn"
                                    onClick={() => {
                                        setQuery("");
                                        setDebouncedQuery("");
                                    }}
                                >
                                    <i className="bi bi-x clear-icon" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="ms-md-auto d-flex align-items-center gap-2">
                        <small className="text-muted me-2"><strong> Résultats : {totalCount}</strong></small>

                        <Form.Select
                            value={pageSize}
                            onChange={handlePageSizeChange}
                            aria-label="Taille page"
                        >
                            <option value={3}>3 / page</option>
                            <option value={10}>10 / page</option>
                            <option value={20}>20 / page</option>
                        </Form.Select>
                    </div>
                </div>

                {loading ? (
                    <>
                        <Row>
                            <Col md={3} >
                                <ProductLoader />
                            </Col>
                            <Col md={3}>
                                <ProductLoader />
                            </Col>
                            <Col md={3}>
                                <ProductLoader />
                            </Col>
                        </Row>
                    </>
                ) : (
                    <>
                        {totalCount === 0 ? (
                            <div className="alert alert-info no-product-message">Aucun produit trouvé.</div>
                        ) : (
                            <>
                                <Row xs={1} md={2} lg={3} className="g-3">
                                    {currentItems.map((prod) => (
                                        <Col key={prod.id}>
                                            <ProductCard
                                                product={prod}
                                                onEdit={() => setEditing(prod)}
                                                onDelete={() => setDeleting(prod)}
                                            />
                                        </Col>
                                    ))}
                                </Row>


                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <div>
                                    </div>
                                    <Pagination className="mb-0">
                                        <Pagination.First onClick={() => handlePageClick(1)} disabled={page === 1} />
                                        <Pagination.Prev onClick={() => handlePageClick(page - 1)} disabled={page === 1} />
                                        {paginationRange().map((p) => (
                                            <Pagination.Item key={p} active={p === page} onClick={() => handlePageClick(p)}>
                                                {p}
                                            </Pagination.Item>
                                        ))}
                                        <Pagination.Next onClick={() => handlePageClick(page + 1)} disabled={page === totalPages} />
                                        <Pagination.Last onClick={() => handlePageClick(totalPages)} disabled={page === totalPages} />
                                    </Pagination>
                                </div>
                            </>
                        )}
                    </>
                )}


                <AddProductModal
                    show={showAdd}
                    onHide={() => setShowAdd(false)}
                    projectId={projectId}
                    onSuccess={handleAdded}
                />


                <ProductModal
                    show={showModal}
                    onHide={closeProjectModal}
                    projectId={projectId}
                    NameProject={projectName}
                    simpleOneHide={simpleCloseModal}
                    simpleOneShow={() => setModal(true)}
                />


                {editing && (
                    <EditProductModal
                        show={!!editing}
                        onHide={() => setEditing(null)}
                        product={editing}
                        onSuccess={handleUpdated}
                        projectId={projectId}
                    />
                )}


                {deleting && (
                    <DeleteProductModal
                        show={!!deleting}
                        onHide={() => setDeleting(null)}
                        product={deleting}
                        onSuccess={handleDeleted}
                    />
                )}
            </div>
        </>
    );
}
