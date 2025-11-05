import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Form, InputGroup } from 'react-bootstrap';
import productService from 'services/productService';
import utilService from 'services/utilService';
import { Spinner } from 'react-bootstrap';
import CataLogueService from 'services/catalogueService';
import { useHistory } from 'react-router-dom/cjs/react-router-dom.min';
import notifyService from 'services/notifyService';
import "../../assets/styles/components/_paniermodal.scss";
import { formatMgaFloat } from 'utils/formatMGA2';

export default function PanierModal({
    show,
    handleClose,
    productCommande,
    setProductCommande,
    setCartCount,
    idProjet
}) {
    const [quantities, setQuantities] = useState({});
    const [nomProduits, setNomProduits] = useState({});
    const [loadingAll, setLoadingAll] = useState(false);
    const [loadingDelete, setLoadingDelete] = useState(false);
    const [loadingOne, setLoadingOne] = useState({});
    const [userData, setUserData] = useState(null);
    const history = useHistory();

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

    useEffect(() => {
        if (show && productCommande.length > 0) {
            fetchNomsProduits();
            fetchProfil();
        }
    }, [show, productCommande, userData]);

    const handleQuantityChange = (productId, value) => {
        const newQuantity = Math.max(1, parseInt(value, 10) || 1);
        setQuantities(prev => ({
            ...prev,
            [productId]: newQuantity
        }));

        setProductCommande(prevPanier =>
            prevPanier.map(product =>
                product.id === productId ? { ...product, nombre: newQuantity } : product
            )
        );
    };

    const totalPrix = productCommande.reduce((sum, product) => {
        const prix = parseFloat(
            (
                (parseFloat(product.prix_vente) || 0) +
                ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
            )
        ) || 0;
        const quantite = parseInt(product.nombre, 10) || 0;
        return sum + (prix * quantite);
    }, 0).toFixed(2);

    const fetchNomsProduits = async () => {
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
    };

    const fetchProfil = async () => {
        try {
            let response = await CataLogueService.profil(history.push);
            setUserData(response.data.user);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
        }
    };

    const handleCommanderUnProduit = async (product) => {
        setLoadingOne(prev => ({ ...prev, [product.id]: true }));

        try {
            setProductCommande(prev => {
                const updated = prev.filter(p => p.id !== product.id);
                setCartCount(updated.length);
                return updated;
            });
        } catch (err) {
            console.error("Erreur lors de la commande :", err);
        } finally {
            setLoadingOne(prev => ({ ...prev, [product.id]: false }));
        }
    };

    const handleCommanderTout = async () => {
        setLoadingAll(true);
        try {
            const result = await CataLogueService.commanderTout(idProjet, productCommande, userData);
            setProductCommande([]);
            setCartCount(0);
            handleClose();
            notifyService.success("commande effectué avec succes");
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
        notifyService.success("Panier vidé avec succès");
        setLoadingDelete(false);
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header className="text-white">
                <Modal.Title>Panier</Modal.Title>
                <i className="bi bi-x-lg fs-4 ms-auto close-button-custom" onClick={handleClose}></i>
            </Modal.Header>
            <Modal.Body>
                {productCommande.length === 0 ? (
                    <p className="text-center">Votre panier est vide.</p>
                ) : (
                    <Table striped bordered hover responsive className='table-numbers-panier'>
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Designation</th>
                                <th className="text-end">Prix (Ar)</th>
                                <th className="text-end">TVA (%)</th>
                                <th className="text-end">Prix unitaire (Ar)</th>
                                <th >Quantité</th>
                                <th className="text-end">Sous-Total (Ar)</th>
                                <th className="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productCommande.map((product) => (
                                <tr key={product.id}>
                                    <td>{nomProduits[product.id] || "Chargement..."}</td>
                                    <td>
                                        {utilService.stripHTML(product.designation)}
                                    </td>
                                    <td className="text-end">
                                        {formatMgaFloat((parseFloat(product.prix_vente) || 0).toFixed(2))} 
                                    </td>
                                    <td className="text-end">
                                        {parseFloat(product.tva).toFixed(2)} 
                                    </td>

                                    <td className="text-end">
                                        {formatMgaFloat((
                                            (parseFloat(product.prix_vente) || 0) +
                                            ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
                                        ).toFixed(2))} 
                                    </td>

                                    <td>
                                        <InputGroup >
                                            <Form.Control
                                                type="number"
                                                min="1"
                                                value={quantities[product.id] || 1}
                                                onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                                className="text-center qty-input"
                                            />
                                        </InputGroup>
                                    </td>
                                    <td className="text-end">
                                        {formatMgaFloat(((parseFloat(
                                            (
                                                (parseFloat(product.prix_vente) || 0) +
                                                ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
                                            )
                                        ) || 0) * (parseInt(product.nombre, 10) || 1)).toFixed(2))} 
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            className="asako-btn asako-btn-danger"
                                            variant="success"
                                            size="sm"
                                            onClick={() => handleCommanderUnProduit(product)}
                                            title="Enlever ce produit du panier"
                                            disabled={loadingOne[product.id] || loadingAll}
                                        >
                                            {loadingOne[product.id] || loadingAll ? (
                                                <>
                                                    <Spinner animation="border" size="sm" /> En cours...
                                                </>
                                            ) : (
                                                <i className="bi bi-trash-fill"></i>
                                            )}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colSpan="6" className="text-end">Total (Ar):</th>
                                <th className="text-end">{formatMgaFloat(totalPrix)} </th>
                                    <th>
                                        <Button
                                            className="asako-btn asako-btn-danger"
                                            variant="success"
                                            size="sm"
                                            onClick={() => viderPanier()}
                                            title="Vider le panier"
                                            disabled={loadingDelete||loadingAll}
                                        >
                                            { loadingDelete || loadingAll ? (
                                                <>
                                                    <Spinner animation="border" size="sm" /> En cours...
                                                </>
                                            ) : (
                                                "Vider le panier"
                                            )}
                                        </Button>
                                </th>
                            </tr>
                        </tfoot>
                    </Table>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Fermer
                </Button>
                {productCommande.length > 0 && (
                    <Button variant="primary" onClick={handleCommanderTout} className="asako-btn asako-btn-primary" disabled={loadingAll}>
                        {loadingAll ?
                            (<><Spinner
                                animation="border"
                                size="sm" /> commander...
                            </>) :
                            `Commander Tous Les Produits (${productCommande.length})`
                        }
                    </Button>
                )}
            </Modal.Footer>
        </Modal>
    );
}