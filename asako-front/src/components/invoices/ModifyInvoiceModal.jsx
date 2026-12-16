import React, { useState, useEffect, useMemo } from "react";
import { Modal, Button, Form, Spinner, Row, Col, Table, InputGroup } from "react-bootstrap";
import invoiceService from "services/invoiceService";
import notifyService from "services/notifyService";
import FormRequired from "components/FormRequired";
import { formatMGA } from "utils/NumberFormatter";
import SelectProductModal from "components/invoices/SelectProductModal";
import SelectClientModal from "components/invoices/SelectClientModal";
import clientsService from "services/clientsService";

const stripHtmlTags = (str) => {
    if (!str) return "";
    return str
        .toString()
        .replace(/<[^>]*>/g, "")
        .trim();
};

const ModifyInvoiceModal = ({ show, handleClose, invoice, projectId, onSuccess }) => {
    const [formData, setFormData] = useState({
        date: "",
        client_name: "",
        client_phone: "",
        paid_amount: "",
        notes: "",
        signatory_name: "",
        signatory_position: "",
        items: [{ designation: "", unit_price: "", quantity: 1, total: 0, product_id: null, isFromProduct: false }],
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [validated, setValidated] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [currentItemIndex, setCurrentItemIndex] = useState(null);

    // États pour la sélection de client
    const [showClientModal, setShowClientModal] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);
    const [clientSuggestions, setClientSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [allClients, setAllClients] = useState([]);

    // Charger tous les clients au montage
    useEffect(() => {
        if (show && projectId) {
            clientsService
                .getClientsByProjectId(projectId)
                .then((result) => {
                    const data = Array.isArray(result) ? result : result?.data || [];
                    setAllClients(data);
                })
                .catch((err) => console.error("Erreur chargement clients:", err));
        }
    }, [show, projectId]);

    // Suggestions de clients lors de la saisie
    useEffect(() => {
        if (selectedClient) {
            setShowSuggestions(false);
            return;
        }

        if (formData.client_name.trim().length > 0) {
            const query = formData.client_name.toLowerCase();
            const suggestions = allClients.filter((client) => {
                const fullName = `${client.nom || ""} ${client.prenom || ""}`.toLowerCase();
                return (
                    fullName.includes(query) ||
                    (client.email && client.email.toLowerCase().includes(query)) ||
                    (client.telephone && client.telephone.includes(query))
                );
            });
            setClientSuggestions(suggestions.slice(0, 5));
            setShowSuggestions(suggestions.length > 0);
        } else {
            setClientSuggestions([]);
            setShowSuggestions(false);
        }
    }, [formData.client_name, allClients, selectedClient]);

    const openProductModal = (idx) => {
        setCurrentItemIndex(idx);
        setShowProductModal(true);
    };

    const handleSelectProduct = (product) => {
        if (currentItemIndex !== null) {
            const newItems = [...formData.items];
            const cleanDesignation = stripHtmlTags(product.designation || product.name || "");
            const unitPrice = product.prix_vente ?? product.unit_price ?? product.price ?? 0;

            newItems[currentItemIndex] = {
                designation: cleanDesignation,
                unit_price: unitPrice || "",
                quantity: product.quantity || 1,
                total: (unitPrice || 0) * (product.quantity || 1),
                product_id: product.id,
                isFromProduct: true,
            };

            setFormData({ ...formData, items: newItems });
            setCurrentItemIndex(null);
        }
    };

    const handleSelectClientFromModal = (clientData) => {
        setSelectedClient(clientData.client);
        setFormData({
            ...formData,
            client_name: clientData.name,
            client_phone: clientData.client.telephone || "",
        });
        setShowSuggestions(false);
    };

    const handleSelectSuggestion = (client) => {
        const fullName = `${client.nom || ""} ${client.prenom || ""}`.trim();
        setSelectedClient(client);
        setFormData({
            ...formData,
            client_name: fullName,
            client_phone: client.telephone || "",
        });
        setShowSuggestions(false);
    };

    const handleClearClient = () => {
        setSelectedClient(null);
        setFormData({ ...formData, client_name: "", client_phone: "" });
        setShowSuggestions(false);
    };

    const openClientModal = () => {
        setShowClientModal(true);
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
            const matchingClient = invoice.client_id ? allClients.find((c) => c.id === invoice.client_id) : null;

            setSelectedClient(matchingClient || null);

            setFormData({
                date: formattedDate,
                client_name: invoice.client_name || "",
                client_phone: invoice.client_phone || matchingClient?.telephone || "",
                paid_amount: (invoice.paid_amount || 0).toString(),
                notes: invoice.notes || "",
                signatory_name: invoice.signatory_name || "",
                signatory_position: invoice.signatory_position || "",
                items:
                    invoice.items && invoice.items.length > 0
                        ? invoice.items.map((item) => ({
                              designation: stripHtmlTags(item.designation || ""),
                              unit_price: item.unit_price || "",
                              quantity: item.quantity || 1,
                              total: (item.unit_price || 0) * (item.quantity || 1),
                              product_id: item.product_id || null,
                              isFromProduct: !!item.product_id,
                          }))
                        : [
                              {
                                  designation: "",
                                  unit_price: "",
                                  quantity: 1,
                                  total: 0,
                                  product_id: null,
                                  isFromProduct: false,
                              },
                          ],
            });
            setError("");
            setValidated(false);
        }
    }, [invoice, show, allClients]);

    const handleItemChange = (idx, field, value) => {
        const newItems = [...formData.items];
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

        setFormData({ ...formData, items: newItems });
    };

    const addItem = () => {
        setFormData({
            ...formData,
            items: [
                ...formData.items,
                { designation: "", unit_price: "", quantity: 1, total: 0, product_id: null, isFromProduct: false },
            ],
        });
    };

    const removeItem = (idx) => {
        if (formData.items.length <= 1) return;
        const newItems = [...formData.items];
        newItems.splice(idx, 1);
        setFormData({ ...formData, items: newItems });
    };

    const totalAmount = useMemo(
        () => formData.items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0),
        [formData.items],
    );

    const remainingAmount = useMemo(() => {
        const paid = parseFloat(formData.paid_amount) || 0;
        const remaining = totalAmount - paid;
        return remaining > 0 ? remaining.toFixed(2) : "0.00";
    }, [formData.paid_amount, totalAmount]);

    const handlePaidInvalid = (e) => {
        e.target.setCustomValidity("Le montant payé ne doit pas dépasser le montant total de la facture");
    };

    const handlePaidInput = (e) => {
        e.target.setCustomValidity("");
    };

    const handleModalClose = () => {
        setFormData({
            date: "",
            client_name: "",
            client_phone: "",
            paid_amount: "",
            notes: "",
            signatory_name: "",
            signatory_position: "",
            items: [{ designation: "", unit_price: "", quantity: 1, total: 0, product_id: null, isFromProduct: false }],
        });
        setError("");
        setValidated(false);
        setSelectedClient(null);
        setClientSuggestions([]);
        setShowSuggestions(false);
        handleClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setValidated(true);

        if (!formData.client_name || formData.client_name.trim() === "") {
            setError("Le nom du client est obligatoire.");
            notifyService.error("Le nom du client est obligatoire.");
            return;
        }

        if (
            !formData.date ||
            formData.items.some(
                (i) =>
                    !i.designation ||
                    i.unit_price === "" ||
                    i.quantity === "" ||
                    parseFloat(i.unit_price) < 0 ||
                    parseInt(i.quantity) <= 0,
            )
        ) {
            setError("Remplis tous les champs obligatoires (désignation, PU ≥ 0 et quantité > 0)");
            notifyService.error("Remplis tous les champs correctement.");
            return;
        }

        if (totalAmount <= 0) {
            setError("Le montant total doit être supérieur à 0");
            notifyService.error("Le montant total doit être positif");
            return;
        }

        if (parseFloat(formData.paid_amount || 0) > totalAmount) {
            setError("Le montant payé ne peut pas dépasser le montant total");
            notifyService.error("Le montant payé ne peut pas dépasser le montant total");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                date: formData.date,
                client_name: formData.client_name || null,
                client_id: selectedClient?.id || null,
                client_phone: formData.client_phone || null,
                paid_amount: formData.paid_amount ? parseFloat(formData.paid_amount) : 0,
                notes: formData.notes || null,
                signatory_name: formData.signatory_name || null,
                signatory_position: formData.signatory_position || null,
                items: formData.items.map((item) => ({
                    designation: item.designation,
                    unit_price: parseFloat(item.unit_price),
                    quantity: parseInt(item.quantity),
                    product_id: item.product_id || null,
                })),
            };

            await invoiceService.updateInvoice(projectId, invoice.id, payload);

            notifyService.success("Facture mise à jour avec succès !");

            if (onSuccess) onSuccess();
            handleModalClose();
        } catch (err) {
            console.error("Erreur lors de la mise à jour :", err);
            setError(err?.response?.data?.message || "Erreur lors de la mise à jour");
            notifyService.error("Erreur lors de la mise à jour");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Modal
                show={show && !showProductModal && !showClientModal}
                onHide={handleModalClose}
                size="xl"
                centered
                dialogClassName="asako__modal invoice-modal"
            >
                <Modal.Header className="header">
                    <Modal.Title as="h4">Modifier la facture #{invoice?.reference}</Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleModalClose}></i>
                </Modal.Header>

                <Modal.Body className="form p-4">
                    {error && <div className="alert alert-danger">{error}</div>}

                    <Form noValidate validated={validated} onSubmit={handleSubmit}>
                        {/* Ligne 1 : Date et Nom du client */}
                        <Row className="mb-4 gy-4">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>
                                        <i className="bi bi-calendar-check mr-2 icon"></i>Date de la facture{" "}
                                        <FormRequired />
                                    </Form.Label>
                                    <Form.Control
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="position-relative">
                                    <Form.Label>
                                        <i className="bi bi-person-fill mr-2 icon"></i>Nom du client <FormRequired />
                                    </Form.Label>
                                    <InputGroup>
                                        <Form.Control
                                            type="text"
                                            name="client_name"
                                            value={formData.client_name}
                                            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                            placeholder="Nom du client"
                                            required
                                            disabled={!!selectedClient}
                                            className={
                                                selectedClient ? "client-input-disabled" : "client-input-enabled"
                                            }
                                        />

                                        {!formData.client_name && !selectedClient && (
                                            <Button
                                                variant="outline-primary"
                                                onClick={openClientModal}
                                                title="Choisir un client dans la base"
                                            >
                                                <i className="bi bi-person-plus-fill"></i>
                                            </Button>
                                        )}

                                        {(formData.client_name || selectedClient) && (
                                            <Button
                                                variant="outline-secondary"
                                                onClick={handleClearClient}
                                                title="Effacer"
                                            >
                                                <i className="bi bi-x"></i>
                                            </Button>
                                        )}
                                    </InputGroup>

                                    {showSuggestions && !selectedClient && (
                                        <div className="client-suggestions-container">
                                            {clientSuggestions.map((client) => (
                                                <div
                                                    key={client.id}
                                                    onClick={() => handleSelectSuggestion(client)}
                                                    className="client-suggestion-item"
                                                >
                                                    <div className="fw-bold">
                                                        {`${client.nom || ""} ${client.prenom || ""}`.trim()}
                                                    </div>
                                                    <small className="text-muted">
                                                        {client.email || client.telephone || ""}
                                                    </small>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* Ligne 2 : Notes et Téléphone */}
                        <Row className="mb-4 gy-4">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>
                                        <i className="bi bi-chat-left-text mr-2 icon"></i>Notes / Commentaires
                                    </Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        name="notes"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Remarques..."
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>
                                        <i className="bi bi-telephone-fill mr-2 icon"></i>Numéro du client
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="client_phone"
                                        value={formData.client_phone}
                                        placeholder="Rempli automatiquement"
                                        disabled
                                        className="client-phone-disabled"
                                    />
                                    {formData.client_phone && (
                                        <small className="text-muted d-block mt-1">
                                            <i className="bi bi-info-circle mr-1"></i>
                                            Numéro du client sélectionné
                                        </small>
                                    )}
                                    {!formData.client_phone && selectedClient && (
                                        <small className="text-warning d-block mt-1">
                                            <i className="bi bi-exclamation-triangle mr-1"></i>
                                            Aucun numéro enregistré pour ce client
                                        </small>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>
                        {/* Ligne 3 : Nom et Poste du signataire */}
                        <Row className="mb-4 gy-4">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>
                                        <i className="bi bi-person-badge mr-2 icon"></i>Nom du signataire
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="signatory_name"
                                        value={formData.signatory_name}
                                        onChange={(e) => setFormData({ ...formData, signatory_name: e.target.value })}
                                        placeholder="Ex : Jean Rakoto"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>
                                        <i className="bi bi-briefcase mr-2 icon"></i>Poste du signataire
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="signatory_position"
                                        value={formData.signatory_position}
                                        onChange={(e) =>
                                            setFormData({ ...formData, signatory_position: e.target.value })
                                        }
                                        placeholder="Ex : Directeur Administratif"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        {/* ITEMS FACTURE */}
                        <h5>
                            <i className="bi bi-list-columns-reverse mr-2 icon"></i>
                            Détails de la facture
                        </h5>
                        <Table bordered hover size="sm" className="mb-4 invoice-items-table">
                            <thead>
                                <tr>
                                    <th className="invoice-item-col-designation">
                                        Désignation <FormRequired />
                                    </th>
                                    <th className="invoice-item-col-pu text-end">
                                        PU (Ar) <FormRequired />
                                    </th>
                                    <th className="invoice-item-col-qty text-end">
                                        Quantité <FormRequired />
                                    </th>
                                    <th className="invoice-item-col-total text-end">Total (Ar)</th>
                                    <th className="invoice-item-col-actions text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {formData.items.map((item, idx) => (
                                    <tr key={idx}>
                                        <td className="invoice-item-col-designation">
                                            <InputGroup size="sm" className="invoice-item-designation-group">
                                                <Form.Control
                                                    type="text"
                                                    value={item.designation}
                                                    placeholder="Désignation"
                                                    onChange={(e) =>
                                                        handleItemChange(idx, "designation", e.target.value)
                                                    }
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
                                                onChange={(e) => handleItemChange(idx, "unit_price", e.target.value)}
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
                                                onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                                                required
                                                size="sm"
                                            />
                                        </td>
                                        <td className="align-middle text-end fw-bold">{formatMGA(item.total)}</td>
                                        <td className="align-middle text-center">
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={() => removeItem(idx)}
                                                disabled={formData.items.length <= 1}
                                                className="me-2"
                                            >
                                                <i className="bi bi-dash-circle"></i>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        <Button variant="outline-primary" onClick={addItem}>
                            <i className="bi bi-plus-circle btn-icon-spacer"></i>
                            Ajouter désignation
                        </Button>
                        {/* Récapitulatif et Paiement */}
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
                                                    value={formData.paid_amount}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, paid_amount: e.target.value })
                                                    }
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

                        {/* Footer du Formulaire */}
                        <div className="d-flex justify-content-center mt-4">
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={loading || totalAmount <= 0}
                                className="w-50"
                            >
                                {loading ? (
                                    <>
                                        <Spinner animation="border" size="sm" className="mr-2" /> Mise à jour...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-save mr-1"></i> Enregistrer les modifications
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
            <SelectClientModal
                show={showClientModal}
                onHide={() => setShowClientModal(false)}
                projectId={projectId}
                onSelectClient={handleSelectClientFromModal}
            />
        </>
    );
};

export default ModifyInvoiceModal;
