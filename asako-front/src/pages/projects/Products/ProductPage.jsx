import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import productService from "services/productService";
import projectService from "services/projectService";
import ProductCard from "components/product/ProductCard";
import AddProductModal from "components/product/AddProductModal";
import EditProductModal from "components/product/EditProductModal";
import DeleteProductModal from "components/product/DeleteProductModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes,faSearch } from "@fortawesome/free-solid-svg-icons";
import {
    Container,
    Row,
    Col,
    Button,
    Spinner,
    Form,
    InputGroup,
    Pagination
} from "react-bootstrap";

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
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 300);
        return () => clearTimeout(t);
    }, [query]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            let data = [];
            if (productService.getProductbyidproject(projectId)) {
                data = await productService.getProductbyidproject(projectId);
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
        fetchProjectName();
    }, [projectId]);

    const fetchProjectName = async (projectId) => {
        try {
            const projectData = await projectService.getProjectById(projectId);
            setProjectName(projectData.name);
        } catch (err) {
            console.error("Erreur fetchProjectName:", err);
        }
    };


    const filtered = useMemo(() => {
        if (!debouncedQuery) return products;
        return products.filter((p) => {
            const q = debouncedQuery;
            if ((p.name || "").toLowerCase().includes(q)) return true;
            const item = p.product_item;
            if (!item) return false;
            if ((item.designation || "").toLowerCase().includes(q)) return true;
            if ((item.description || "").toLowerCase().includes(q)) return true;
            return false;
        });
    }, [products, debouncedQuery]);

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
        fetchProducts();
    };

    const handleUpdated = () => {
        setEditing(null);
        fetchProducts();
    };

    const handleDeleted = () => {
        setDeleting(null);
        fetchProducts();
    };

    return (
        <Container className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Produits du projet {projectName}</h2>
                <Button className="asako-btn asako-btn-primary w-20" onClick={() => setShowAdd(true)}>Ajouter</Button>
            </div>

            <div className="mb-3 d-flex justify-content-between align-items-center">
                <InputGroup style={{ maxWidth: 520 }}>
                    <InputGroup.Text id="search-icon">
                        <FontAwesomeIcon icon={faSearch} />
                    </InputGroup.Text>
                    <InputGroup.Text id="search-icon">🔎</InputGroup.Text>
                    <Form.Control
                        placeholder="Rechercher par nom, désignation ou description..."
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Recherche produits"
                        aria-describedby="search-icon"
                    />
                    <Button variant="outline-secondary" onClick={() => { setQuery(""); setDebouncedQuery(""); }}>
                        <FontAwesomeIcon icon={faTimes} />
                    </Button>
                </InputGroup>

                <div className="ms-md-auto d-flex align-items-center gap-2">
                    <small className="text-muted me-2">Résultats : <strong>{totalCount}</strong></small>

                    <Form.Select
                        value={pageSize}
                        onChange={handlePageSizeChange}
                        style={{ width: 120 }}
                        aria-label="Taille page"
                    >
                        <option value={3}>3 / page</option>
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                    </Form.Select>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-5"><Spinner animation="border" /></div>
            ) : (
                <>
                    {totalCount === 0 ? (
                        <div className="alert alert-info">Aucun produit trouvé.</div>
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
                                    <small className="text-muted">
                                        Page {page} / {totalPages} — affichage {(startIndex + 1)}-{Math.min(startIndex + pageSize, totalCount)} sur {totalCount}
                                    </small>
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
        </Container>
    );
}
