
import React, { useState, useEffect } from "react";
import { Card, Button } from "react-bootstrap";
import productService from "services/productService";
import "../../assets/styles/components/_productCard.scss"
import { formatMGA } from "utils/NumberFormatter";
import utilService from "services/utilService";
import DefaultProductImage from "../../assets/images/default-product.jpg";

const DEFAULT_IMAGE_PATH = DefaultProductImage; 

export default function ProductCard({ product, onEdit, onDelete }) {
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const [urlImage, setUrlImage] = useState("null");
    const [imageExist, setImageExist] = useState(false);
    const [isLoadingImage, setIsLoadingImage] = useState(true);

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

        setIsLoadingImage(true);
        setUrlImage(null);

        if (product?.picture) {
            utilService.getFile(product.picture)
                .then((result) => {
                    setUrlImage(result);
                })
                .catch(() => {
                    setUrlImage(null);
                })
                .finally(() => {
                    setIsLoadingImage(false);
                });
        } else {
            setIsLoadingImage(false);
        }
    }, [product]);

    const finalImg = urlImage ? urlImage : DefaultProductImage;

    return (
        <Card className="product-card shadow-sm border-0 mb-4">
            <div className="product-image-wrapper-admin">
                {isLoadingImage ? (
                    <div className="skeleton-loader"></div>
                ) : (
                    <img
                        src={finalImg}
                        className={urlImage ? "upload-preview-admin" : "product-image-admin"}
                        alt="product"
                    />
                )}

                <span className="product-name">{nomTypeProduit}</span>
            </div>

            <Card.Body className="d-flex flex-column">
                {product ? (
                    <>
                        <Card.Subtitle className="product-code mb-1 text-muted">
                            Code : <strong>{product.id}</strong>
                        </Card.Subtitle>
                        <div
                            className="product-text-section"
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
                        <ul className="list-unstyled small mb-3">
                            <li>Prix achat:{" "}
                                <strong>
                                    {formatMGA(product.prix_achat)} Ar
                                </strong>
                            </li>
                            <li>Prix vente:{" "}
                                <strong>
                                    {formatMGA(product.prix_vente)} Ar
                                </strong>
                            </li>
                            <li>TVA:{" "}
                                <strong>
                                    {product.tva}%
                                </strong>
                            </li>
                            <li>Nombre:{" "}
                                <strong>
                                    {formatMGA(product.nombre)}
                                </strong>
                            </li>
                        </ul>
                        <ul className="list-unstyled small mb-3">
                            <li>
                                Prix total:{" "}
                                <strong>
                                    {formatMGA((((product.tva) * product.prix_vente + 100 * product.prix_vente) / 100))} Ar
                                </strong>
                            </li>
                            <li>
                                Bénéfice:{" "}
                                <strong>
                                    {formatMGA(product.prix_vente - product.prix_achat)} Ar
                                </strong>
                            </li>
                        </ul>
                    </>
                ) : (
                    <div className="text-muted mb-3">Aucun produit trouvé.</div>
                )}
                <div className="mt-auto d-flex justify-content-end gap-2">
                    <Button size="xs" className="asako-btn btn-icon-mini asako-btn-primary-reverse" variant="outline-primary" onClick={onEdit}>
                        <i className="bi bi-pencil-fill"></i>
                    </Button>
                    <Button size="xs" className="asako-btn btn-icon-mini asako-btn-danger" variant="outline-primary" onClick={onDelete}>
                        <i className="bi bi-trash-fill"></i>
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
}
