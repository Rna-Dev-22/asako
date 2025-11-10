import React, { useState, useEffect, useMemo } from "react";
import { Modal, Button, Form, Spinner, Alert, Card } from "react-bootstrap";
import invoiceService from "services/invoiceService";
import notifyService from "services/notifyService";
import FormRequired from "components/FormRequired";

const ModifyInvoiceModal = ({ show, handleClose, invoice, projectId, onSuccess }) => {
  const [formData, setFormData] = useState({
    date: "",
    client_name: "",
    total_amount: "",
    paid_amount: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatMGA = (price) => {
    const numericPrice = parseFloat(price);
    return isNaN(numericPrice) ? '0 Ar' : new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2 }).format(numericPrice) + " Ar";
  };

  useEffect(() => {
    if (invoice && show) {
      let formattedDate = "";
      if (invoice.date) {
        const dateObj = new Date(invoice.date);
        if (!isNaN(dateObj.getTime())) {
          formattedDate = dateObj.toISOString().split("T")[0];
        }
      }

      setFormData({
        date: formattedDate,
        client_name: invoice.client_name || "",
        total_amount: (invoice.total_amount || 0).toString(), 
        paid_amount: (invoice.paid_amount || 0).toString(),
        notes: invoice.notes || "",
      });

      setError("");
    }
  }, [invoice, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const remainingAmount = useMemo(() => {
      const total = parseFloat(formData.total_amount) || 0;
      const paid = parseFloat(formData.paid_amount) || 0;
      const remaining = total - paid;
      return remaining > 0 ? remaining : 0.00;
  }, [formData.total_amount, formData.paid_amount]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const total = parseFloat(formData.total_amount);
    const paid = parseFloat(formData.paid_amount);

    if (!formData.date || !total) {
      setError("Veuillez remplir tous les champs obligatoires (*)");
      notifyService.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (paid > total) {
      setError("Le montant payé ne peut pas dépasser le montant total");
      notifyService.error("Le montant payé ne peut pas dépasser le montant total");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        date: formData.date,
        client_name: formData.client_name || null,
        total_amount: total,
        paid_amount: paid || 0,
        notes: formData.notes || null,
      };

      await invoiceService.updateInvoice(projectId, invoice.id, payload);
      
      notifyService.success("Facture mise à jour avec succès !");
      
      if (onSuccess) {
        onSuccess();
      }
      
      handleClose(); 
    } catch (err) {
      console.error("Erreur lors de la mise à jour de la facture :", err);
      const errorMessage = err?.response?.data?.message || "Erreur lors de la mise à jour";
      setError(errorMessage);
      notifyService.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setError("");
    handleClose();
  };


  return (
    <Modal show={show} onHide={handleModalClose} size="lg" centered>
      <Modal.Header className="p-0 border-0" style={{ height: 0 }}>
      </Modal.Header>

      <Modal.Body className="p-0"> 
        <Card className="shadow-none border-0">
            <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                    <i className="bi bi-pencil-square me-2"></i>
                    Modifier la facture #{invoice?.reference}
                </h5>
                <Button 
                    variant="primary" 
                    onClick={handleModalClose}
                    className="p-0 border-0 bg-transparent text-white"
                    aria-label="Fermer"
                    disabled={loading}
                >
                    <i className="bi bi-x-lg" style={{ fontSize: '1.2rem' }}></i>
                </Button>
            </Card.Header>

            <Card.Body>
                {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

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
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Nom du client</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="client_name"
                                    value={formData.client_name}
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
                                    value={formData.notes}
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
                                    value={formData.total_amount}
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
                                    value={formData.paid_amount}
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

                    <div className="d-flex justify-content-end gap-2">
                        <Button
                            variant="outline-secondary"
                            onClick={handleModalClose}
                            disabled={loading}
                        >
                            <i className="bi bi-x-circle me-1"></i> Annuler
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Spinner animation="border" size="sm" className="me-2" /> Mise à jour...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle me-2"></i>
                                    Enregistrer les modifications
                                </>
                            )}
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
      </Modal.Body>
    </Modal>
  );
};

export default ModifyInvoiceModal;