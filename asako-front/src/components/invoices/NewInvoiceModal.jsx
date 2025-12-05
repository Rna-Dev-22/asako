import React, { useState, useMemo } from "react";
import { Form, Button, Spinner, Row, Col, Table, Modal, InputGroup} from "react-bootstrap";
import invoiceService from "services/invoiceService";
import notifyService from "services/notifyService";
import FormRequired from "components/FormRequired";
import { formatMGA } from "utils/NumberFormatter";
import SelectProductModal from "components/invoices/SelectProductModal";

const stripHtmlTags = (str) => {
  if (!str) return "";
  return str.toString().replace(/<[^>]*>/g, "").trim();
};

export default function NewInvoiceModal({ projectId, show, onClose, onSuccess }) {
  
  const initialFormState = {
    date: new Date().toISOString().split("T")[0],
    client_name: "",
    paid_amount: "",
    notes: "",
    signatory_name: "",
    signatory_position: "",
    items: [ { designation: "", unit_price: "", quantity: 1, total: 0, product_id: null, isFromProduct: false } ],
  };
    
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validated, setValidated] = useState(false);
  const [clientInvalid, setClientInvalid] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [currentItemIndex, setCurrentItemIndex] = useState(null);


  const handleItemChange = (idx, field, value) => {
    const newItems = [...form.items];
    newItems[idx][field] = value;
    if (field === "unit_price" || field === "quantity") {
      const quantity = parseInt(newItems[idx].quantity) || 0;
      const price = parseFloat(newItems[idx].unit_price) || 0;
      newItems[idx].total = quantity * price;
    }
    if (field === "designation") {
      newItems[idx].isFromProduct = false;
      newItems[idx].product_id = null;
    }
    setForm({ ...form, items: newItems });
  };

  const openProductModal = (idx) => {
    setCurrentItemIndex(idx);
    setShowProductModal(true);
  };

  const handleSelectProduct = (product) => {
    if (currentItemIndex !== null) {
      const newItems = [...form.items];
      const cleanDesignation = stripHtmlTags(
        product.designation || product.name || ""
      );

      const unitPrice =
        product.prix_vente ?? product.unit_price ?? product.price ?? 0;

      newItems[currentItemIndex] = {
        designation: cleanDesignation,      
        unit_price: unitPrice || "",
        quantity: product.quantity || 1,
          total: (unitPrice || 0) * (product.quantity || 1),
        product_id: product.id,
        isFromProduct: true,
      };

      setForm({ ...form, items: newItems });
      setCurrentItemIndex(null);
    }
  };

  const resetItem = (idx) => {
    const newItems = [...form.items];
    newItems[idx] = {
      designation: "",
      unit_price: "",
      quantity: 1,
      total: 0,
      product_id: null,
      isFromProduct: false
    };
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { designation: "", unit_price: "", quantity: 1, total: 0 }]
    });
  };
  
  const removeItem = idx => {
    if (form.items.length <= 1) return; 
    const newItems = [...form.items];
    newItems.splice(idx, 1);
    setForm({ ...form, items: newItems });
  };
  
  const totalAmount = useMemo(() =>
    form.items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0)
  , [form.items]);
  
  const remainingAmount = useMemo(() => {
    const paid = parseFloat(form.paid_amount) || 0;
    const remaining = totalAmount - paid;
    return remaining > 0 ? remaining.toFixed(2) : "0.00";
  }, [form.paid_amount, totalAmount]);
  
  const handleCloseModal = () => {
    setForm(initialFormState);
    setError("");
    setValidated(false);
    if (onClose) onClose();
  };
  
  const handlePaidInvalid = (e) => {
    e.target.setCustomValidity("Le montant payé ne doit pas dépasser le montant total de la facture");
  };
  const handlePaidInput = (e) => {
    e.target.setCustomValidity("");
  };
  const handleClientInvalid = (e) => {
    e.target.setCustomValidity("Le nom du client est obligatoire");
  };

  const handleClientInput = (e) => {
    e.target.setCustomValidity("");
    setClientInvalid(false); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setValidated(true);

    if (!form.client_name || form.client_name.trim() === "") {
        setError("Le nom du client est obligatoire.");
        setClientInvalid(true); 
        notifyService.error("Le nom du client est obligatoire.");
        return;
    } else {
        setClientInvalid(false); 
    }

    
    if (!form.date || form.items.some(i => !i.designation || i.unit_price === "" || i.quantity === "" || parseFloat(i.unit_price) < 0 || parseInt(i.quantity) <= 0)) {
      setError("Remplis tous les champs obligatoires (désignation, PU ≥ 0 et quantité > 0)");
      notifyService.error("Remplis tous les champs correctement.");
      return;
    }
    if (totalAmount <= 0) {
      setError("Le montant total doit être supérieur à 0");
      notifyService.error("Le montant total doit être positif");
      return;
    }
    if (parseFloat(form.paid_amount || 0) > totalAmount) {
      setError("Le montant payé ne peut pas dépasser le montant total");
      notifyService.error("Le montant payé ne peut pas dépasser le montant total");
      return;
    }
    
    try {
      setLoading(true);
      const payload = {
        date: form.date,
        client_name: form.client_name || null,
        paid_amount: form.paid_amount ? parseFloat(form.paid_amount) : 0,
        notes: form.notes || null,
        signatory_name: form.signatory_name || null,
        signatory_position: form.signatory_position || null,
        items: form.items.map(item => ({
          designation: item.designation,
          unit_price: parseFloat(item.unit_price),
          quantity: parseInt(item.quantity),
          product_id: item.product_id || null
        }))
      };
      
      const response = await invoiceService.createInvoice(projectId, payload);
      notifyService.success(`Facture créée : ${response.data.reference}`);
      if (onSuccess) onSuccess(response);
      handleCloseModal(); 
      
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de la création de la facture");
      notifyService.error("Erreur lors de la création de la facture");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Modal 
      show={show && !showProductModal} 
      onHide={handleCloseModal} 
      size="xl" 
      centered 
      dialogClassName="asako__modal invoice-modal" 
    >
        <Modal.Header className="header"> 
            <Modal.Title as="h4">Créer une nouvelle facture</Modal.Title>
            <i className="bi bi-x-lg" onClick={handleCloseModal}></i>
        </Modal.Header>
        <Modal.Body className="form p-4">
            {error && <div className="alert alert-danger">{error}</div>}
            <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Row className="mb-4 gy-4">
                    <Col md={6}>
                        <Form.Group>
                            <Form.Label>
                              <i className="bi bi-calendar-check me-2"></i>  Date de la facture <FormRequired /> 
                            </Form.Label>
                            <Form.Control
                                type="date"
                                name="date"
                                value={form.date}
                                onChange={e => setForm({ ...form, date: e.target.value })}
                                required
                            />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group>
                            <Form.Label>
                              <i className="bi bi-person-fill me-2"></i>Nom du client <FormRequired />
                            </Form.Label>
                            <Form.Control
                                type="text"
                                name="client_name"
                                value={form.client_name}
                                onChange={e => setForm({ ...form, client_name: e.target.value })}
                                placeholder="Nom du client"
                                required
                                className={clientInvalid ? "is-invalid" : ""}
                                onInvalid={handleClientInvalid}
                                onInput={handleClientInput}
                            />
                        </Form.Group>
                    </Col>
                </Row>
                <Row className="mb-4 gy-4">
                    <Col md={6}>
                        <Form.Group>
                            <Form.Label>
                                <i className="bi bi-person-badge me-2"></i>Nom du signataire
                            </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="signatory_name"
                                    value={form.signatory_name}
                                    onChange={e => setForm({ ...form, signatory_name: e.target.value })}
                                    placeholder="Ex : Jean Rakoto"
                                />
                        </Form.Group>
                    </Col>
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>
                                    <i className="bi bi-briefcase me-2"></i>Poste du signataire
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="signatory_position"
                                    value={form.signatory_position}
                                    onChange={e => setForm({ ...form, signatory_position: e.target.value })}
                                    placeholder="Ex : Directeur Administratif"
                                />
                            </Form.Group>
                        </Col>
                </Row>
                
                <Row className="mb-4">
                    <Col md={6}>
                        <Form.Group>
                            <Form.Label><i className="bi bi-chat-left-text me-2"></i>Notes / Commentaires</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="notes"
                                value={form.notes}
                                onChange={e => setForm({ ...form, notes: e.target.value })}
                                placeholder="Remarques..."
                            />
                        </Form.Group>
                    </Col>
                </Row>

                {/* ITEMS FACTURE */}
                <h5><i className="bi bi-list-columns-reverse me-2"></i>
                    Détails de la facture</h5>
                <Table bordered hover size="sm" className="mb-4 invoice-items-table">
                    <thead>
                        <tr>
                            <th className="invoice-item-col-designation">Désignation <FormRequired /></th>
                            <th className="invoice-item-col-pu text-end">PU (Ar) <FormRequired /></th>
                            <th className="invoice-item-col-qty text-end">Quantité <FormRequired /></th>
                            <th className="invoice-item-col-total text-end">Total (Ar)</th>
                            <th className="invoice-item-col-actions text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {form.items.map((item, idx) => (
                            <tr key={idx}>
                                <td className="invoice-item-col-designation">
                                  <InputGroup size="sm" className="invoice-item-designation-group">
                                    <Form.Control
                                      type="text"
                                      value={item.designation}
                                      placeholder="Désignation"
                                      onChange={e => handleItemChange(idx, "designation", e.target.value)}
                                      required
                                    />
                                    <Button
                                      variant="outline-primary"
                                      size="sm"
                                      onClick={() => openProductModal(idx)}
                                      title="Choisir un produit"
                                      className="btn-product-select"
                                    >
                                      <i className="bi bi-box-seam"></i>
                                    </Button>
                                  </InputGroup>
                                </td>
                                <td>
                                    <Form.Control
                                        type="number"
                                        value={item.unit_price}
                                        min="0"
                                        step="any"
                                        placeholder="0"
                                        className="bg-light text-end"
                                        onChange={e => handleItemChange(idx, "unit_price", e.target.value)}
                                        required
                                        size="sm"
                                    />
                                </td>
                                <td>
                                    <Form.Control
                                        type="number"
                                        value={item.quantity}
                                        min="1" 
                                        placeholder="1"
                                        className="bg-light text-end"
                                        onChange={e => handleItemChange(idx, "quantity", e.target.value)}
                                        required
                                        size="sm"
                                    />
                                </td>
                                <td className="align-middle text-end fw-bold">
                                    {formatMGA(item.total)}
                                </td>
                                <td className="align-middle text-center">
                                    <Button 
                                        variant="danger" 
                                        size="sm" 
                                        onClick={() => removeItem(idx)} 
                                        disabled={form.items.length <= 1}
                                        className="me-2"
                                    >
                                        <i className="bi bi-dash-circle"></i>
                                    </Button>
                                    {idx === form.items.length - 1 && (
                                        <Button variant="success" size="sm" onClick={addItem}>
                                            <i className="bi bi-plus-circle"></i>
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
                <Row className="justify-content-end mb-4">
                    <Col md={6}>
                        <Table borderless className="mb-0 summary-table">
                            <tbody>
                                <tr className="fw-bold">
                                    <td>Montant Total :</td>
                                    <td className="text-end text-primary">{formatMGA(totalAmount)}</td>
                                </tr>
                                <tr>
                                    <td>
                                        <Form.Label className="mb-0">Montant payé :</Form.Label>
                                    </td>
                                    <td className="text-end">
                                        <Form.Control
                                            type="number"
                                            name="paid_amount"
                                            value={form.paid_amount}
                                            onChange={e => setForm({ ...form, paid_amount: e.target.value })}
                                            min="0"
                                            max={totalAmount}
                                            step="any"
                                            placeholder="0.00"
                                            className="text-end bg-light"
                                            onInvalid={handlePaidInvalid}
                                            onInput={handlePaidInput}
                                        />
                                    </td>
                                </tr>
                                <tr className="text-danger fw-bold">
                                    <td>Reste à Payer :</td>
                                    <td className="text-end">{formatMGA(remainingAmount)}</td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                </Row>
                <div className="d-flex justify-content-center mt-4">
                    <Button 
                        variant="primary"
                        type="submit"
                        disabled={loading || totalAmount <= 0}
                        className="w-50"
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
        </Modal.Body>
    </Modal>
    <SelectProductModal
        show={showProductModal}
        onHide={() => {
          setShowProductModal(false);
          setCurrentItemIndex(null);
        }}
        projectId={projectId}
        onSelectProduct={handleSelectProduct}
      />
  </>  
  );
}