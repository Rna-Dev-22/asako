import React, { useState, useCallback, useMemo } from "react";
import { Modal, Spinner, Table, Button } from "react-bootstrap";
import paymentService from "services/paymentService";
import { toast } from "react-toastify";
import { formatDate, formatTime, formatCurrency } from "utils/pipes/formatter";

const PaymentHistoryModal = ({ studentId, trainingId, promotionId, projectId }) => {
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [editingPayment, setEditingPayment] = useState(null);
    const [editForm, setEditForm] = useState({ amount: "", payment_method: "", payment_note: "" });
    const [errorMessage, setErrorMessage] = useState("");

    const handleOpen = useCallback(async () => {
        setShow(true);
        setLoading(true);

        try {
            const res = await paymentService.getPaymentHistory(studentId, trainingId, promotionId, projectId);
            setPaymentHistory(res.payments || []);
        } catch (error) {
            console.error("Erreur chargement historique:", error);
            toast.error("Erreur lors du chargement de l'historique de paiement.");
        } finally {
            setLoading(false);
        }
    }, [studentId, trainingId, promotionId, projectId]);

    const handleClose = useCallback(() => {
        setShow(false);
        setPaymentHistory([]);
        setEditingPayment(null);
        setErrorMessage("");
    }, []);

    //modification
    const sortedPaymentHistory = useMemo(() => {
        return [...paymentHistory].sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));
    }, [paymentHistory]);

    const handleEditClick = (payment) => {
        setEditingPayment(payment);
        setEditForm({
            amount: payment.amount,
            payment_method: payment.payment_method,
            payment_note: payment.payment_note || "",
        });
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm((prev) => ({ ...prev, [name]: value }));
        setErrorMessage("");
    };

    const handleSave = async () => {
        try {
            setErrorMessage("");
            setLoading(true);
            await paymentService.updatePayment(editingPayment.id, editForm, projectId);
            toast.success("Paiement modifié avec succès.");
            setEditingPayment(null);

            // Recharger l'historique
            const res = await paymentService.getPaymentHistory(studentId, trainingId, promotionId, projectId);
            setPaymentHistory(res.payments || []);
        } catch (error) {
            console.error("Erreur modification:", error);

            setErrorMessage(error.response?.data?.message || "Erreur lors de la modification.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                size="sm"
                onClick={handleOpen}
                className="asako-btn-icon asako-btn-primary"
                title="Voir l'historique des paiements"
            >
                <i className="bi bi-clock-history icon-history"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal" size="lg">
                <Modal.Header className="header">
                    <Modal.Title>Historique des paiements</Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: "pointer" }}></i>
                </Modal.Header>

                <Modal.Body>
                    {loading ? (
                        <div className="text-center py-3">
                            <Spinner animation="border" />
                        </div>
                    ) : editingPayment ? (
                        <div className="p-3">
                            <h4>
                                <b>Modifier le paiement</b>
                            </h4>
                            <div className="mb-2">
                                <label>Montant (Ar)</label>
                                <input
                                    type="number"
                                    className={`form-control ${errorMessage ? "is-invalid" : ""}`}
                                    name="amount"
                                    value={editForm.amount}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div className="mb-3">
                                {errorMessage && (
                                    <small className="text-danger">
                                        <i className="bi bi-exclamation-circle me-1"></i>
                                        {errorMessage}
                                    </small>
                                )}
                            </div>

                            <div className="mb-3"></div>
                            <div className="d-flex gap-2">
                                <Button variant="primary" onClick={handleSave}>
                                    Enregistrer
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Table bordered striped responsive className="text-center">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Heure</th>
                                    <th>Montant (Ar)</th>
                                    <th>Mode</th>
                                    <th>Note</th>
                                    <th>Enregistré par</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedPaymentHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center text-muted">
                                            <i className="bi bi-info-circle me-1"></i> Aucun paiement enregistré pour
                                            cet apprenant.
                                        </td>
                                    </tr>
                                ) : (
                                    sortedPaymentHistory.map((p) => (
                                        <tr key={p.id}>
                                            <td>{formatDate(p.payment_date)}</td>
                                            <td>{formatTime(p.payment_date)}</td>
                                            <td>
                                                <strong>{formatCurrency(p.amount)}</strong>
                                            </td>
                                            <td>
                                                {p.payment_method
                                                    ? p.payment_method.charAt(0).toUpperCase() +
                                                      p.payment_method.slice(1)
                                                    : "-"}
                                            </td>
                                            <td>{p.payment_note || "-"}</td>
                                            <td>{p.recorded_by_name || "-"}</td>
                                            <td>
                                                <button
                                                    className="asako-btn-icon asako-btn-primary"
                                                    onClick={() => handleEditClick(p)}
                                                >
                                                    <i className="bi bi-pencil-fill"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    )}
                </Modal.Body>

                <Modal.Footer>
                    <Button className="asako-btn asako-btn-secondary" onClick={handleClose}>
                        Fermer
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default PaymentHistoryModal;
