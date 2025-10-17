import React from "react";
import { Card, Button } from "react-bootstrap";

export default function ProductCard({ product, onEdit, onDelete }) {
    const item = product.product_item;
    return (
        <Card className="h-80 mb-4">
            <Card.Body className="d-flex flex-column">
                <div>
                    <Card.Title>{product.name}</Card.Title>
                    {item ? (
                        <>
                            <Card.Subtitle className="mb-2 text-muted">{item.designation}</Card.Subtitle>
                            <Card.Text style={{ minHeight: 60 }}>{item.description || "—"}</Card.Text>
                            <ul className="list-unstyled small mb-2">
                                <li>Prix achat: {item.prix_achat}</li>
                                <li>Prix vente: {item.prix_vente}</li>
                                <li>TVA: {item.tva}%</li>
                                <li>Nombre: {item.nombre}</li>
                                <li>Type: {item.type_produit}</li>
                            </ul>
                        </>
                    ) : (
                        <div className="text-muted mb-3">Aucun item renseigné.</div>
                    )}
                </div>

                <div className="mt-auto d-flex justify-content-end gap-2">
                    <Button size="sm" className="asako-btn-primary-reverse" variant="outline-primary" onClick={onEdit}>Modifier</Button>
                    <Button size="sm" className="asako-btn asako-btn-danger w-80" variant="outline-primary" onClick={onDelete}>Supprimer</Button>
                </div>
            </Card.Body>
        </Card>
    );
}
