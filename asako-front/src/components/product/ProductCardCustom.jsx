import React from "react";
import { Card, Button } from "react-bootstrap";
import productService from "services/productService";
import { useState } from "react";
import { useEffect } from "react";
import "../../assets/styles/components/_productCardCustom.scss"
import { formatMGA } from "utils/NumberFormatter";
import notifyService from "services/notifyService";
import utilService from "services/utilService";
import CataLogueService from "services/catalogueService";

export default function ProductCardCustom({ product , setCartCount ,cartCount ,setProductCommande , productCommande}) {
    const [nomTypeProduit, setNomTypeProduit] = useState("");
    const isProductInCart = productCommande.some(item => item.id === product.id);
    const minStockNumber = 1;
    const [urlImage, setUrlImage] = useState("");
    const [imageExist, setImageExist] = useState(false);

    useEffect(() => {
        if (imageExist) {
            CataLogueService.getFile(product.picture)
                .then(result => {
                    setUrlImage(result);
                })
                .catch(error => console.error(error));
        }
    }, [product.picture, imageExist]);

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

        if (product?.picture) {
            setImageExist(true);
        }
    }, [product]);

    const handelaClickAdd = () => {
        const available = Number(product.nombre );

        if (available < minStockNumber) {
            notifyService.error("Le stock est épuisé pour le moment. Veuillez réessayer ultérieurement");
            return;
        }
        
        if (isProductInCart) {
            setProductCommande((prevCommande) => {
                const itemInCart = prevCommande.find(item => item.id === product.id);

                if (itemInCart && itemInCart.nombre > 1) {
                    setCartCount(cartCount - 1);
                    return prevCommande.map(item =>
                        item.id === product.id ? { ...item, nombre: item.nombre - 1 } : item
                    );
                } else {
                    setCartCount(cartCount - 1);
                    return prevCommande.filter(item => item.id !== product.id);
                }
            });

        } else {
            const newProduct = { ...product, nombre: 1 };
            setProductCommande((prevCommande) => [...prevCommande, newProduct]);
            setCartCount(cartCount + 1);
        }
    };

    return (
        <Card className="product-card-custom shadow-sm border-0 mb-1">
            {imageExist ? (
                                <img
                                    src={urlImage}
                                    alt="Aperçu du produit"
                                    className="upload-preview"
                                />
                            ) : (
                                <Card.Img
                                    variant="top"
                                    src="/black.png"
                                    className="product-image"
                                />
                            )}
                <span className="product-name">{nomTypeProduit}</span>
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
                    {(isProductInCart) ? (
                        <Button
                            className="btn btn-danger d-flex align-items-center product-commander"
                            onClick={handelaClickAdd}
                        >
                            <i className="bi bi-cart3" />
                            <span>Enlever du panier</span>
                        </Button>
                    ) : (
                        <Button
                            className="asako-btn asako-btn-primary d-flex align-items-center product-commander"
                            onClick={handelaClickAdd}
                            title={`${Number(product.nombre )} ${utilService.pluralizeInt(Number(product.nombre), "produit")} ${utilService.pluralizeInt(Number(product.nombre),"disponible")}`}
                            >
                            <i className="bi bi-cart3" />
                            <span>Ajouter au panier</span>
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    );
}
