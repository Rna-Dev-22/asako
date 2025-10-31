import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Form, InputGroup } from 'react-bootstrap';
import productService from 'services/productService';
import utilService from 'services/utilService';
import { Spinner } from 'react-bootstrap';

/**
 * Composant Modal pour afficher et gérer le panier.
 * @param {boolean} show - État d'ouverture/fermeture du modal.
 * @param {function} handleClose - Fonction pour fermer le modal.
 * @param {Array<Object>} productCommande - Liste des produits dans le panier (avec quantité 'nombre').
 * @param {function} setProductCommande - Fonction pour mettre à jour la liste des produits du panier.
 * @param {function} onCommanderProduit - Fonction à appeler pour commander un seul produit.
 * @param {function} onCommanderTout - Fonction à appeler pour commander tous les produits.
 */
export default function PanierModal({
    show,
    handleClose,
    productCommande,
    setProductCommande,
    setCartCount
}) {
    const [quantities, setQuantities] = useState({});
    const [nomProduits, setNomProduits] = useState({});
    const [loadingAll, setLoadingAll] = useState(false);
    const [loadingOne, setLoadingOne] = useState({});

    // PanierModal.jsx

    // ... autres imports et fonctions ...

    useEffect(() => {
        if (show && productCommande.length > 0) {
            // 1️⃣ Simplification : On suppose que ProductCardCustom a déjà mis à jour `nombre`.
            // On initialise seulement l'état local des quantités pour les champs de formulaire.
            const initialQuantities = productCommande.reduce((acc, p) => {
                // Assure que la quantité par défaut est 1 si jamais elle manque (sécurité)
                acc[p.id] = p.nombre && p.nombre > 0 ? p.nombre : 1;
                return acc;
            }, {});

            setQuantities(initialQuantities);
        } else if (show && productCommande.length === 0) {
            // Optionnel : Réinitialiser si le panier est vide à l'ouverture
            setQuantities({});
        }
        // Retirer 'productCommande' de la dépendance si possible, 
        // ou s'assurer que sa structure est stable à l'ouverture.
        // Pour l'instant, on le garde pour réagir aux changements externes.
    }, [show, productCommande]); // Garder 'productCommande' ici est nécessaire pour réagir aux ajouts externes.


    // ... reste des fonctions et du JSX de PanierModal ...


    useEffect(() => {
        if (show && productCommande.length > 0) {
            fetchNomsProduits();
        }
    }, [show, productCommande]);

    /**
     * Gère le changement de quantité pour un produit spécifique.
     * @param {number} productId - L'ID du produit.
     * @param {string} value - La nouvelle valeur de la quantité (sous forme de chaîne).
     */
    const handleQuantityChange = (productId, value) => {
        const newQuantity = Math.max(1, parseInt(value, 10) || 1); // Min 1

        // 1. Mettre à jour l'état local des quantités pour l'affichage dans le formulaire
        setQuantities(prev => ({
            ...prev,
            [productId]: newQuantity
        }));

        // 2. Mettre à jour l'état global du panier (productCommande)
        setProductCommande(prevPanier =>
            prevPanier.map(product =>
                product.id === productId ? { ...product, nombre: newQuantity } : product
            )
        );
    };

    /**
     * Prépare les données pour la commande d'un seul produit.
     * @param {Object} product - Le produit à commander.
     */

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
                noms[product.id] = res.name; // Associe l'id du produit du panier à son nom
            }
            setNomProduits(noms);
        } catch (err) {
            console.error("Erreur lors de la récupération des noms de produits :", err);
        }
    };

    const handleCommanderUnProduit = async (product) => {
        setLoadingOne(prev => ({ ...prev, [product.id]: true }));

        try {
            console.log(`Commande d'un produit: ID ${product.id}, Quantité: ${product.nombre}`);
            // 🔥 ici ton appel API, ex:
            // await commandeService.create(product);

            // Si succès → retirer du panier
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
            console.log("Commande de tous les produits :", productCommande);
            // 🔥 Appel API global ici (par exemple une commande groupée)
            // await commandeService.commanderTout(productCommande);

            setProductCommande([]);
            setCartCount(0);
            handleClose();
        } catch (err) {
            console.error("Erreur commande tout :", err);
        } finally {
            setLoadingAll(false);
        }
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
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Designation</th>
                                <th className="text-end">Prix </th>
                                <th className="text-end">Tva</th>
                                <th className="text-center">Prix unitaire</th>
                                <th className="text-center">Quantité</th>
                                <th className="text-end">Sous-Total</th>
                                <th className="text-center">Action</th>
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
                                        {(parseFloat(product.prix_vente) || 0).toFixed(2)} Ar
                                    </td>
                                    <td className="text-end">
                                        {(
                                            ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
                                        ).toFixed(2)} Ar
                                    </td>

                                    <td className="text-end">
                                        {(
                                            (parseFloat(product.prix_vente) || 0) +
                                            ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
                                        ).toFixed(2)} Ar
                                    </td>

                                    <td>
                                        <InputGroup >
                                            <Form.Control
                                                type="number"
                                                min="1"
                                                value={quantities[product.id] || 1}
                                                onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                                className="text-center"
                                            />
                                        </InputGroup>
                                    </td>
                                    <td className="text-end fw-bold">
                                        {((parseFloat(
                                            (
                                                (parseFloat(product.prix_vente) || 0) +
                                                ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
                                            )
                                        ) || 0) * (parseInt(product.nombre, 10) || 1)).toFixed(2)} Ar
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            className="asako-btn asako-btn-primary"
                                            variant="success"
                                            size="sm"
                                            onClick={() => handleCommanderUnProduit(product)}
                                            title="Commander ce seul produit"
                                            disabled={loadingOne[product.id] || loadingAll}
                                        >
                                            {loadingOne[product.id] || loadingAll ? (
                                                <>
                                                    <Spinner animation="border" size="sm" /> Commande...
                                                </>
                                            ) : (
                                                "Commander"
                                            )}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colSpan="6" className="text-end">Total Global:</th>
                                <th className="text-end">{totalPrix} Ar</th>
                                <th></th>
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