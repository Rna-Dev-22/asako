import React from "react";
import { Card, Button } from "react-bootstrap";
import productService from "services/productService";
import { useState } from "react";
import { useEffect } from "react";
import "../../assets/styles/components/_productCard.scss"
import utilService from "services/utilService";

export default function ProductCard({ product, onEdit, onDelete }) {
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const maxLengthDesc = 96;
    const fullText = product.description || "—";
    const truncated = utilService.truncateText(fullText, maxLengthDesc);
    const [displayText, setDisplayText] = useState(truncated);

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

    return (
        <Card className="product-card shadow-sm border-0 mb-4">
            <div className="product-image-wrapper">
                <Card.Img
                    variant="top"
                    src="/black.jpg"
                    className="product-image"
                />
                <span className="product-name">{nomTypeProduit}</span>
            </div>

            <Card.Body className="d-flex flex-column">
                {product ? (
                    <>
                        <Card.Subtitle className="mb-2 text-muted">
                            {product.designation}
                        </Card.Subtitle>
                        <Card.Text
                            className="product-description"
                            onMouseEnter={() => {
                                if (truncated !== fullText) {
                                    setDisplayText(fullText); // seulement si c’est tronqué
                                }
                            }}
                            onMouseLeave={() => setDisplayText(truncated)}
                        >
                            {displayText}
                        </Card.Text>
                        <ul className="list-unstyled small mb-3">
                            <li>Prix achat: {product.prix_achat}</li>
                            <li>Prix vente: {product.prix_vente}</li>
                            <li>TVA: {product.tva}%</li>
                            <li>Nombre: {product.nombre}</li>
                        </ul>
                    </>
                ) : (
                    <div className="text-muted mb-3">Aucun produit trouvé.</div>
                )}
                <div className="mt-auto d-flex justify-content-end gap-2">
                    <Button size="sm" className="asako-btn-primary-reverse" variant="outline-primary" onClick={onEdit}>
                        <i className="bi bi-pencil-fill"></i>
                    </Button>
                    <Button size="sm" className="asako-btn asako-btn-danger w-80" variant="outline-primary" onClick={onDelete}>
                        <i className="bi bi-trash-fill"></i>
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
}
