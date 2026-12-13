import React, { useCallback } from "react";
import { Table, Spinner } from "react-bootstrap";
import { useState } from "react";
import CataLogueService from "services/catalogueService";
import { useEffect } from "react";
import productService from "services/productService";
import utilService from "services/utilService";
import {Button} from "react-bootstrap";
import notifyService from "services/notifyService";
import CommandeHistoriqueSkeleton from "./CommandeHistoriqueSkeleton";
import { formatMgaFloat } from "utils/formatMGA2";

export default function CommandeHistorique({ profilData }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const first = 1;
    const itemsPerPage = 5;
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = orders.slice(indexOfFirstItem, indexOfLastItem);
    const [designations, setDesignations] = useState({});
    const [editingOrderId, setEditingOrderId] = useState(null);
    const [newDeliveryLocation, setNewDeliveryLocation] = useState("");
    const [editError, setEditError] = useState("");
    const [loadingEditId, setLoadingEditId] = useState(null);

    const fetchOrderClient = useCallback(async () => {
        try {
            setLoading(true)
            let response = await CataLogueService.getOrderByIdCustom(profilData.id);
            setOrders(response.data.data);
            await fetchDesignations(response.data.data);
            setLoading(false);
        } catch (err) {
            console.error("erreur fetchOrderClient :", err)
            setLoading(false);
        }
    }, [profilData.id]);

    useEffect(() => {
        fetchOrderClient();
    }, [fetchOrderClient]);

    const fetchDesignations = async (orders) => {
        const newDesignations = {};
        for (const order of orders) {
            if (order.product_item_id) {
                try {
                    const response = await productService.getProductItemById(order.product_item_id);
                    newDesignations[order.product_item_id] = utilService.stripHTML(response.designation);
                } catch (err) {
                    console.error("Erreur fetchProductItem:", err);
                    newDesignations[order.product_item_id] = "-";
                }
            } else {
                newDesignations[order.product_item_id] = "-";
            }
        }
        setDesignations(newDesignations);
    };

    const handleNext = () => {
        if (currentPage < Math.ceil(orders.length / itemsPerPage)) {
            setCurrentPage(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    const handleEditClick = (order) => {
        setEditingOrderId(order.id);
        setNewDeliveryLocation(order.delivery_location || "");
    };

const handleSaveClick = async (project_id, orderId) => {
    const locationValue = newDeliveryLocation.trim();
    if (!locationValue) {
        setEditError("Le lieu de livraison est obligatoire.");
        return;
    }
    setEditError(""); 
    
    try {
        setLoadingEditId(orderId);
        await CataLogueService.updateTaskCardOrder( project_id, orderId, {
            "delivery_location": newDeliveryLocation,
        });
        fetchOrderClient()
        setEditingOrderId(null);
        setNewDeliveryLocation("");
        notifyService.success("Lieu de livraison modifié avec succès");
        
    } catch(error) {
        console.error("Erreur de sauvegarde :", error);
        notifyService.error("Échec de la modification du lieu de livraison.");
    } finally {
        setLoadingEditId(null); 
    }
};
    
    const handleCancelClick = () => {
        setEditingOrderId(null);
        setNewDeliveryLocation("");
        setEditError(""); 
    }

    const handleLocationChange = (e) => {
        setNewDeliveryLocation(e.target.value);
        if (e.target.value.trim() !== "") {
            setEditError("");
        }
    };

    if (loading) {
        return <CommandeHistoriqueSkeleton/>;
    }

    if (!orders || orders.length === 0) {
        return <p className="text-center py-4 text-muted">Aucun historique de commande trouvé.</p>;
    }

    return (
        <Table className="tablecustom-orders" striped bordered hover responsive size="sm">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Nom produit</th>
                    <th>designation</th>
                    <th>Date livraison</th>
                    <th>Lieu de livraison</th>
                    <th>Prix unitaire (Ar)</th>
                    <th>Quantité</th>
                    <th>Total (Ar)</th>
                    <th>Statut paiement</th>
                    <th>action</th>
                </tr>
            </thead>
            <tbody>
                {currentOrders.map(order => (
                    <tr key={order.id}>
                        <td className="text-center">{order.created_at}</td>
                        <td className="text-center">{order.product_type}</td>
                        <td className="text-center">{designations[order.product_item_id] || "-"}</td>
                        <td className="text-center">{order.delivery_date || "-"}</td>
                        <td className="text-center">
                            {editingOrderId === order.id ? (
                                <div className="d-flex flex-column align-items-center">
                                    <input 
                                        type="text"
                                        className={`form-control form-control-sm ${editError ? 'is-invalid' : ''}`}
                                        value={newDeliveryLocation}
                                        onChange={handleLocationChange}
                                        required
                                    />
                                    {editError && (
                                        <small className="text-danger mt-1">
                                            {editError}
                                        </small>
                                    )}
                                </div>
                            ) : (
                                order.delivery_location
                            )}
                        </td>
                        <td className="text-end">{formatMgaFloat(order.price)}</td>
                        <td className="text-end">{order.quantite}</td>
                        <td className="text-end">{formatMgaFloat(order.quantite * order.price)}</td>
                        <td className="text-center">
                            <span className={`badge bg-${order.is_paid ? "success" : "danger"}`}>
                                {order.is_paid ? "Payée" : "Impayée"}
                            </span>
                        </td>
                        <td className="text-center">
                            {editingOrderId === order.id ? (
                                <>
                                    <Button
                                        className="asako-btn asako-btn-primary"
                                        size="xs"
                                        disabled={loadingEditId === order.id} 
                                    >
                                        {loadingEditId === order.id ? (
                                            <Spinner animation="border" size="sm" />
                                        ) : (
                                            <i
                                                className="bi bi-check-lg fs-4 me-2 close-button-custom"
                                                title="Sauvegarder"
                                                onClick={() => handleSaveClick(order.project_id, order.id)}
                                            ></i>
                                        )}
                                    </Button>
                                    <Button className="asako-btn asako-btn-danger" size="xs">
                                        <i
                                            className="bi bi-x-lg fs-4 close-button-custom"
                                            title="Annuler"
                                            onClick={handleCancelClick}
                                        ></i>
                                    </Button>
                                </>
                            ) : (
                                !order.is_paid ? (
                                    <i
                                        className="bi bi-pencil-square fs-4 text-primary update-catalogue close-button-custom"
                                        title="Modifier le lieu de livraison"
                                        onClick={() => handleEditClick(order)}
                                    ></i>
                                ) : (
                                    <span>—</span>
                                )
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>

            <tbody>
                <tr>
                    <th colSpan="10" className="text-end">
                        <div className="d-flex justify-content-between my-2">
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={handlePrev}
                                disabled={currentPage === first}
                            >
                                Précédent
                            </button>
                            <span className="align-self-center">
                                Page {currentPage} / {Math.ceil(orders.length / itemsPerPage)}
                            </span>
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={handleNext}
                                disabled={currentPage === Math.ceil(orders.length / itemsPerPage)}
                            >
                                Suivant
                            </button>
                        </div>
                    </th>
                </tr>
            </tbody>
        </Table>
    );
}
