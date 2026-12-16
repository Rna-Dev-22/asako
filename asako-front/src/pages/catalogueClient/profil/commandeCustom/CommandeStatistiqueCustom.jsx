import React, { useCallback } from "react";
import { Card, Col, Row } from "react-bootstrap";
import { Pie } from "react-chartjs-2";
import { useState } from "react";
import { useEffect } from "react";
import CataLogueService from "services/catalogueService";

const COLORS = ["#4709c2", "#00C49F", "#FFBB28", "#FF8042"];

export default function CommandeStatistiques({ profilData }) {
    const [orders, setOrders] = useState([]);

    const fetchOrderClient = useCallback(async () => {
        try {
            let response = await CataLogueService.getOrderByIdCustom(profilData.id);
            setOrders(response.data.data);
        } catch (err) {
            console.error("erreur fetchOrderClient :", err);
        }
    }, [profilData.id]);

    useEffect(() => {
        fetchOrderClient();
    }, [fetchOrderClient]);

    if (!orders || orders.length === 0) {
        return <p className="text-center py-4 text-muted">Aucune statistique disponible.</p>;
    }

    const total = orders.length;
    const payées = orders.filter((o) => o.is_paid).length;

    const typesProduits = orders.reduce((acc, o) => {
        const type = o.product_type || "Non spécifié";
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {});

    const data = {
        labels: Object.keys(typesProduits),
        datasets: [
            {
                data: Object.values(typesProduits),
                backgroundColor: COLORS,
                borderWidth: 1,
            },
        ],
    };

    return (
        <Row>
            <Col md={12} className="mb-4">
                <Card className={`text-center bg-${payées === total ? "success" : "warning"} text-white`}>
                    <Card.Body>
                        <h3>
                            {payées} / {total}
                        </h3>
                        <p>Commandes payées</p>
                    </Card.Body>
                </Card>
            </Col>
            <Col md={12}>
                <div className="chart-pie-container">
                    <Pie data={data} />
                </div>
            </Col>
        </Row>
    );
}
