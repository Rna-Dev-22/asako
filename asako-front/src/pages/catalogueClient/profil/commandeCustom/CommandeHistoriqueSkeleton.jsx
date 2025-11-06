import React from "react";
import { Table } from "react-bootstrap";

export default function CommandeHistoriqueSkeleton() {
    const rows = Array.from({ length: 5 });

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
                {rows.map((_, index) => (
                    <tr key={index}>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-end">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-end">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-end">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                        <td className="text-center">
                            <div className="personalInfo-icon me-2 w-100 skeleton-line"></div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </Table>
    );
}