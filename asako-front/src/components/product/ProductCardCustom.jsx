import React from "react";
import { Card, Button } from "react-bootstrap";
import productService from "services/productService";
import { useState } from "react";
import { useEffect } from "react";
import "../../assets/styles/components/_productCardCustom.scss"
import { formatMGA } from "utils/NumberFormatter";

export default function ProductCardCustom({ product }) {
    const [nomTypeProduit, setNomTypeProduit] = useState("");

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
        <Card className="product-card-custom shadow-sm border-0 mb-1">
            <div className="product-image-wrapper">
                <Card.Img
                    variant="top"
                    src="/black.jpg"
                    className="product-image"
                />
                <span className="product-name">{nomTypeProduit}</span>
            </div>
            <div className="d-flex flex-column mx-3 mb-3">
                {product ? (
                    <>
                        <div
                            className="product-text-section mb-3"
                        >
                            <Card.Subtitle className="product-designation">
                                <strong
                                    dangerouslySetInnerHTML={{ __html: product.designation }}
                                />
                            </Card.Subtitle>
                            <Card.Text
                                className="product-description"
                                dangerouslySetInnerHTML={{ __html: product.description }}
                            />
                        </div>
                    </>
                ) : (
                    <div className="text-muted mb-3">Aucun produit trouvé.</div>
                )}
                <div className="product-footer mt-auto d-flex justify-content-between align-items-center">
                    <span className="product-price">
                        <strong>{formatMGA(product.prix_vente)} Ar</strong>
                    </span>
                    <Button className="asako-btn asako-btn-primary d-flex align-items-center product-commander">
                        <i className="bi bi-cart3" />
                        <span>Commander</span>
                    </Button>
                </div>
            </div>
        </Card>
    );
}
