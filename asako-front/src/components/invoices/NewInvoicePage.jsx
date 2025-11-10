import React, { useState, useMemo } from "react";
import { Form, Button, Spinner, Card } from "react-bootstrap";
import { useParams, useHistory } from "react-router-dom";
import invoiceService from "services/invoiceService";
import notifyService from "services/notifyService";
import FormRequired from "components/FormRequired";

export default function NewInvoicePage({ onSuccess, onClose }) {
    const history = useHistory();
    const { projectId } = useParams();

    const [form, setForm] = useState({
        date: "",
        client_name: "",
        total_amount: "",
        paid_amount: "",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const remainingAmount = useMemo(() => {
        const total = parseFloat(form.total_amount) || 0;
        const paid = parseFloat(form.paid_amount) || 0;
        const remaining = total - paid;
        return remaining > 0 ? remaining.toFixed(2) : 0.00;
    }, [form.total_amount, form.paid_amount]);

    const formatMGA = (price) => {
        return new Intl.NumberFormat("fr-FR").format(price) + " Ar";
    };

    const handleCloseForm = () => {
        if (onClose) {
            onClose();
        } else {
            history.push(`/projects/${projectId}/invoices`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.date || !form.total_amount) {
            setError("Veuillez remplir tous les champs obligatoires (*)");
            notifyService.error("Veuillez remplir tous les champs obligatoires (*)");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                date: form.date,
                client_name: form.client_name || null,
                total_amount: parseFloat(form.total_amount),
                paid_amount: form.paid_amount ? parseFloat(form.paid_amount) : 0,
                notes: form.notes || null,
            };

            const response = await invoiceService.createInvoice(projectId, payload);
            notifyService.success(`Facture créée avec succès ! Référence : ${response.reference}`);            
            if (onSuccess) onSuccess(response);
            handleCloseForm();
            } catch (err) {
                console.error("Erreur lors de la création de la facture :", err);
                setError(err?.response?.data?.message || "Erreur lors de la création de la facture");
                notifyService.error("Erreur lors de la création de la facture");
            } finally {
            setLoading(false);
            }
        };

    return (
        <div className="container py-4">
            <Card className="shadow-lg border-0">
                <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Ajouter une nouvelle facture</h5>
                    <Button 
                        variant="primary" 
                        onClick={handleCloseForm} 
                        className="p-0 border-0 bg-transparent text-white"
                        aria-label="Fermer"
                        disabled={loading}
                    >
                        <i className="bi bi-x-lg" style={{ fontSize: '1.2rem' }}></i>
                    </Button>
                </Card.Header>
                <Card.Body>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <Form onSubmit={handleSubmit}>
                        <div className="row">
                            
                            {/* COLONNE GAUCHE (Informations générales) */}
                            <div className="col-md-6">
                                
                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Date de la facture <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="date"
                                        value={form.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Nom du client</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="client_name"
                                        value={form.client_name}
                                        onChange={handleChange}
                                        placeholder="Ex : Société ABC"
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Notes / Commentaires</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={4}
                                        name="notes"
                                        value={form.notes}
                                        onChange={handleChange}
                                        placeholder="Ajoutez des remarques ou détails..."
                                    />
                                </Form.Group>
                            </div>
                            
                            {/* COLONNE DROITE (Montants financiers) */}
                            <div className="col-md-6 border-start ps-4">
                                

                                <Form.Group className="mb-3">
                                    <Form.Label>
                                        Montant total <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="total_amount"
                                        value={form.total_amount}
                                        onChange={handleChange}
                                        min="0"
                                        step="any"
                                        required
                                        placeholder="0.00"
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Montant payé</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="paid_amount"
                                        value={form.paid_amount}
                                        onChange={handleChange}
                                        min="0"
                                        step="any"
                                        placeholder="0.00"
                                    />
                                </Form.Group>
                                
                                {/* RESTE À PAYER CALCULÉ AUTOMATIQUEMENT */}
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold text-danger">Reste à Payer</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={formatMGA(remainingAmount)}
                                        readOnly
                                        disabled
                                        className="fw-bold bg-light"
                                    />
                                </Form.Group>
                            </div>
                        </div>
                        
                        <hr className="my-4" />

                        <div className="d-flex justify-content-end">
                            <Button
                                variant="outline-secondary"
                                className="me-2"
                                onClick={handleCloseForm} 
                                disabled={loading}
                            >
                                <i className="bi bi-x-circle me-1"></i> Annuler
                            </Button>
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={loading}
                                className="asako-btn asako-btn-primary"
                            >
                                {loading ? (
                                    <>
                                        <Spinner animation="border" size="sm" className="me-2" /> Enregistrement...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-save me-1"></i> Créer la facture
                                    </>
                                )}
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </div>
    );
}