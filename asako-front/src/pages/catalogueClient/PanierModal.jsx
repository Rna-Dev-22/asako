import React, { useState, useEffect, useCallback } from "react";
import { Modal, Button, Table, Form, InputGroup } from "react-bootstrap";
import productService from "services/productService";
import utilService from "services/utilService";
import { Spinner } from "react-bootstrap";
import CataLogueService from "services/catalogueService";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import notifyService from "services/notifyService";
import "../../assets/styles/components/_paniermodal.scss";
import { formatMgaFloat } from "utils/formatMGA2";

export default function PanierModal({
    show,
    handleClose,
    productCommande,
    setProductCommande,
    setCartCount,
    idProjet,
    fetchProducts,
}) {
    const [quantities, setQuantities] = useState({});
    const [nomProduits, setNomProduits] = useState({});
    const [numberSock, setNumberStock] = useState({});
    const [loadingAll, setLoadingAll] = useState(false);
    const [loadingDelete, setLoadingDelete] = useState(false);
    const [loadingOne, setLoadingOne] = useState({});
    const [userData, setUserData] = useState(null);
    const history = useHistory();
    const [quantityErrors, setQuantityErrors] = useState({});

    useEffect(() => {
        if (show && productCommande.length > 0) {
            const initialQuantities = productCommande.reduce((acc, p) => {
                acc[p.id] = p.nombre && p.nombre > 0 ? p.nombre : 1;
                return acc;
            }, {});
            setQuantities(initialQuantities);
        } else if (show && productCommande.length === 0) {
            setQuantities({});
        }
    }, [show, productCommande]);

    const handleQuantityChange = (productId, value) => {
        const newQuantity = Math.max(1, parseInt(value, 10) || 1);

        if (newQuantity > (numberSock[productId] || 0)) {
            setQuantityErrors((prev) => ({
                ...prev,
                [productId]: `Quantité maximale disponible : ${numberSock[productId]}`,
            }));
            return;
        } else {
            setQuantityErrors((prev) => ({
                ...prev,
                [productId]: null,
            }));
        }

        setQuantities((prev) => ({
            ...prev,
            [productId]: newQuantity,
        }));

        setProductCommande((prevPanier) =>
            prevPanier.map((product) => (product.id === productId ? { ...product, nombre: newQuantity } : product)),
        );
    };

    const totalPrix = productCommande
        .reduce((sum, product) => {
            const prix =
                parseFloat(
                    (parseFloat(product.prix_vente) || 0) +
                        ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0),
                ) || 0;
            const quantite = parseInt(product.nombre, 10) || 0;
            return sum + prix * quantite;
        }, 0)
        .toFixed(2);

    const fetchNomsProduits = useCallback(async () => {
        try {
            const noms = {};
            for (const product of productCommande) {
                const res = await productService.getProductById(product.type_produit);
                noms[product.id] = res.name;
            }
            setNomProduits(noms);
        } catch (err) {
            console.error("Erreur lors de la récupération des noms de produits :", err);
        }
    }, [productCommande]);

    const fetchStockNumber = useCallback(async () => {
        try {
            const number = {};
            for (const product of productCommande) {
                const res = await productService.getProductItemByID(product.id);
                number[product.id] = res.nombre;
            }
            setNumberStock(number);
        } catch (err) {
            console.error("Erreur lors de la récupération des noms de produits :", err);
        }
    }, [productCommande]);

    const fetchProfil = useCallback(async () => {
        try {
            let response = await CataLogueService.profil(history.push);
            setUserData(response.data.user);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
        }
    }, [history]);

    useEffect(() => {
        if (show && productCommande.length > 0) {
            fetchNomsProduits();
            fetchProfil();
            fetchStockNumber();
        }
    }, [show, productCommande, fetchNomsProduits, fetchProfil, fetchStockNumber]);

    const handleCommanderUnProduit = async (product) => {
        setLoadingOne((prev) => ({ ...prev, [product.id]: true }));

        try {
            setProductCommande((prev) => {
                const updated = prev.filter((p) => p.id !== product.id);
                setCartCount(updated.length);
                return updated;
            });
        } catch (err) {
            console.error("Erreur lors de la commande :", err);
        } finally {
            setLoadingOne((prev) => ({ ...prev, [product.id]: false }));
        }
    };

    const handleCommanderTout = async () => {
        const invalidProducts = productCommande.filter((p) => (quantities[p.id] || 0) > (numberSock[p.id] || 0));

        if (invalidProducts.length > 0) {
            const noms = invalidProducts.map((p) => nomProduits[p.id] || "Produit inconnu").join(", ");
            notifyService.error(`Quantité trop élevée pour : ${noms}`);
            return;
        }

        const commandesDetails = productCommande.map((p) => ({
            ...p,
            nom: nomProduits[p.id],
            quantite: quantities[p.id],
            stock: numberSock[p.id],
        }));

        setLoadingAll(true);
        try {
            await CataLogueService.commanderTout(idProjet, commandesDetails, userData);
            setProductCommande([]);
            setCartCount(0);
            handleClose();
            notifyService.success("commande effectué avec succes");
            fetchProducts();
        } catch (err) {
            console.error("Erreur commande tout :", err);
        } finally {
            setLoadingAll(false);
        }
    };

    const viderPanier = () => {
        setLoadingDelete(true);
        setProductCommande([]);
        setCartCount(0);
        handleClose();
        notifyService.success("Panier vidé avec succès");
        setLoadingDelete(false);
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header className="text-white">
                <Modal.Title>
                    Panier ({productCommande.length} {utilService.pluralize(productCommande, "produit")})
                </Modal.Title>
                <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={handleClose}></i>
            </Modal.Header>
            <Modal.Body>
                {productCommande.length === 0 ? (
                    <p className="text-center">Votre panier est vide.</p>
                ) : (
                    <Table striped bordered hover responsive className="table-numbers-panier">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Designation</th>
                                <th className="text-end">Prix (Ar)</th>
                                <th className="text-end">TVA (%)</th>
                                <th className="text-end">Prix unitaire (Ar)</th>
                                <th>Nombre Stock</th>
                                <th>Quantité</th>
                                <th className="text-end">Sous-Total (Ar)</th>
                                <th className="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productCommande.map((product) => (
                                <tr key={product.id}>
                                    <td>{nomProduits[product.id] || "Chargement..."}</td>
                                    <td>{utilService.stripHTML(product.designation)}</td>
                                    <td className="text-end">
                                        {formatMgaFloat((parseFloat(product.prix_vente) || 0).toFixed(2))}
                                    </td>
                                    <td className="text-end">{parseFloat(product.tva).toFixed(2)}</td>

                                    <td className="text-end">
                                        {formatMgaFloat(
                                            (
                                                (parseFloat(product.prix_vente) || 0) +
                                                ((parseFloat(product.tva) || 0) / 100) *
                                                    (parseFloat(product.prix_vente) || 0)
                                            ).toFixed(2),
                                        )}
                                    </td>
                                    <td>{numberSock[product.id]}</td>
                                    <td>
                                        <InputGroup>
                                            <Form.Control
                                                type="number"
                                                min="1"
                                                value={quantities[product.id] || 1}
                                                onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                                className="text-center qty-input"
                                                isInvalid={!!quantityErrors[product.id]}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {quantityErrors[product.id]}
                                            </Form.Control.Feedback>
                                        </InputGroup>
                                    </td>
                                    <td className="text-end">
                                        {formatMgaFloat(
                                            (
                                                (parseFloat(
                                                    (parseFloat(product.prix_vente) || 0) +
                                                        ((parseFloat(product.tva) || 0) / 100) *
                                                            (parseFloat(product.prix_vente) || 0),
                                                ) || 0) * (parseInt(product.nombre, 10) || 1)
                                            ).toFixed(2),
                                        )}
                                    </td>
                                    <td className="text-center">
                                        {loadingOne[product.id] || loadingAll ? (
                                            <Spinner animation="border" size="sm" />
                                        ) : (
                                            <i
                                                className="bi bi-trash-fill text-danger icon-trash-panier"
                                                title="Enlever ce produit du panier"
                                                onClick={() => handleCommanderUnProduit(product)}
                                            ></i>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colSpan="7" className="text-end">
                                    Total (Ar):
                                </th>
                                <th className="text-end">{formatMgaFloat(totalPrix)} </th>
                                <th></th>
                            </tr>
                        </tfoot>
                    </Table>
                )}
            </Modal.Body>
            <Modal.Footer>
                {productCommande.length === 0 && (
                    <Button variant="secondary" onClick={handleClose}>
                        Fermer
                    </Button>
                )}
                {productCommande.length > 0 && (
                    <>
                        <Button
                            className="asako-btn asako-btn-danger"
                            variant="success"
                            size="sm"
                            onClick={() => viderPanier()}
                            title="Vider le panier"
                            disabled={loadingDelete || loadingAll}
                        >
                            {loadingDelete || loadingAll ? (
                                <>
                                    <Spinner animation="border" size="sm" /> En cours...
                                </>
                            ) : (
                                "Vider le panier"
                            )}
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleCommanderTout}
                            className="asako-btn asako-btn-primary"
                            disabled={loadingAll}
                        >
                            {loadingAll ? (
                                <>
                                    <Spinner animation="border" size="sm" /> Validation...
                                </>
                            ) : (
                                `Valider mon panier`
                            )}
                        </Button>
                    </>
                )}
            </Modal.Footer>
        </Modal>
    );
}
