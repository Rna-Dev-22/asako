import React, { useState } from "react";
import { Modal, Button, Table, Form } from "react-bootstrap";
import "../../../assets/css/projects/cashing/cash-movement-billetageModal.scss";
import "../../../assets/css/base.css";

const denominations = [20000, 10000, 5000, 2000, 1000, 500, 200, 100];

const CashMovementModalBilletage = ({ show, handleClose }) => {
    const [billets, setBillets] = useState(
        denominations.map((amount) => ({
            amount,
            count: 0,
            total: 0,
        })),
    );

    const handleCountChange = (index, value) => {
        const newCount = parseInt(value) || 0;
        const updatedBillets = [...billets];

        updatedBillets[index] = {
            ...updatedBillets[index],
            count: newCount,
            total: updatedBillets[index].amount * newCount,
        };

        setBillets(updatedBillets);
    };

    const calculateTotal = () => {
        return billets.reduce((sum, billet) => sum + billet.total, 0);
    };

    const handleReset = () => {
        setBillets(
            denominations.map((amount) => ({
                amount,
                count: 0,
                total: 0,
            })),
        );
    };

    return (
        <Modal show={show} onHide={handleClose} size="md" centered className="billetage-modal">
            <Modal.Header className="Billetage-modal-header text-white d-flex justify-content-between align-items-center">
                <Modal.Title className="fw-bold fs-6 d-flex align-items-center">
                    <i className="bi bi-cash-coin" style={{ marginRight: "0.5rem" }}></i>
                    Billetage
                </Modal.Title>

                <i className="bi bi-x-lg" onClick={() => handleClose(false)} style={{ cursor: "pointer" }}></i>
            </Modal.Header>

            <Modal.Body className="py-2 px-3">
                <div className="table-responsive">
                    <Table bordered size="sm" className="mb-1">
                        <thead>
                            <tr>
                                <th className="text-center py-1" style={{ width: "25%" }}>
                                    Valeur
                                </th>
                                <th className="text-center py-1" style={{ width: "20%" }}>
                                    Quantité
                                </th>
                                <th className="text-center py-1" style={{ width: "25%" }}>
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {billets.map((billet, index) => (
                                <tr key={billet.amount}>
                                    <td className="valeur-champ py-1 pe-2 fw-bold">
                                        {billet.amount.toLocaleString("fr-FR")}
                                    </td>
                                    <td className="text-end py-1 px-1">
                                        <Form.Control
                                            type="number"
                                            min="0"
                                            size="sm"
                                            value={billet.count}
                                            onChange={(e) => handleCountChange(index, e.target.value)}
                                            className="form-control-quantite text-end"
                                            style={{
                                                height: "1.5rem",
                                                paddingTop: "0.1rem",
                                                paddingBottom: "0",
                                                paddingRight: "0.3rem",
                                                textAlign: "right",
                                                lineHeight: "1.5rem",
                                            }}
                                        />
                                    </td>
                                    <td className="champ-total py-1 pe-2 fw-bold" style={{}}>
                                        {billet.total.toLocaleString("fr-FR")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                <div className="d-flex justify-content-end mt-2">
                    <div className="bg-light p-2 rounded">
                        <span className="fw-bold me-2">TOTAL: </span>
                        <span className="fw-bold text-primary">{calculateTotal().toLocaleString("fr-FR")} Ar</span>
                    </div>
                </div>
            </Modal.Body>

            <Modal.Footer className="py-2 px-3">
                <Button variant="primary" onClick={handleReset} size="sm" className="btn-rafraichir px-3">
                    Rafraîchir
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default CashMovementModalBilletage;
