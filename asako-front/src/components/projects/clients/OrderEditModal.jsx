import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Modal, Button, Form, Spinner, Alert, Row, Col } from 'react-bootstrap';
import FormText from 'components/FormText.jsx'; 
import FormSelect from 'components/FormSelect.jsx'; 
import clientsService from 'services/clientsService';
import orderService from 'services/orderService';
import notifyService from 'services/notifyService';
import '../../../assets/css/projects/orders/OrderEditModal.scss';

const OrderEditModal = ({ show, handleClose, orderData, projectId, onOrderUpdated}) => {
    const isMounted = useRef(false);

    const [isLoading, setIsLoading] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const [errors, setErrors] = useState({});
    
    const [formData, setFormData] = useState({
        client_id: '',
        client_name: '',
        contact_number: '',
        delivery_date: '',
        delivery_location: '',
        product_type: '',
        price: 0,
        is_paid: false,
    });
    
    const [clientOptions, setClientOptions] = useState([]);
    const [selectedClientOption, setSelectedClientOption] = useState(null);
    const [clientSuggestions, setClientSuggestions] = useState([]);


    useEffect(() => {
        if (!show) return;

        isMounted.current = true;

        setErrors({});
        setLoadSubmit(false);
        setIsLoading(true);

        const fetchClients = async () => {
            try {
                const result = await clientsService.getClientsByProjectId(projectId);

                const options = (result?.data ?? result ?? []).map(client => ({
                    value: String(client.id),
                    label: client.nom,
                    telephone: client.telephone,
                    adresse: client.adresse,
                }));
                setClientOptions(options);
                initializeFormData(options);
            } catch (err) {
                console.error("Erreur lors du chargement des clients :", err);
                initializeFormData([]);
            }
        };

        const initializeFormData = (options) => {
            if (orderData) {
                const initialClientId = orderData.client?.id ? String(orderData.client.id) : '';

                setFormData({
                    client_id: initialClientId,
                    client_name: orderData.client_name === 'Non renseigné' ? '' : orderData.client_name || '',
                    contact_number: orderData.contact_number === 'Non renseigné' ? '' : orderData.contact_number || '',
                    delivery_date: orderData.delivery_date === 'Non renseigné' ? '' : orderData.delivery_date || '',
                    delivery_location: orderData.delivery_location === 'Non renseigné' ? '' : orderData.delivery_location || '',
                    product_type: orderData.product_type === 'Non renseigné' ? '' : orderData.product_type || '',
                    price: orderData.price || 0,
                    is_paid: orderData.is_paid || false,
                });

                const clientOption = initialClientId
                    ? options.find(opt => opt.value === initialClientId) || null
                    : null;
                setSelectedClientOption(clientOption);
            }

            setIsLoading(false);
        };

        fetchClients();

        return () => {
            isMounted.current = false;
            setIsLoading(false);
            setLoadSubmit(false);
            setFormData({
                client_id: '',
                client_name: '',
                contact_number: '',
                delivery_date: '', 
                delivery_location: '',
                product_type: '',
                price: 0,
                is_paid: false,
            });
            setSelectedClientOption(null);
            setErrors({});
        };
    }, [orderData, projectId, show]);



    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));

        if (name === "client_name") {
            const filtered = clientOptions.filter(c =>
                c.label.toLowerCase().includes(value.toLowerCase())
            );
            setClientSuggestions(filtered);
        }
    };
    const handleSelectClientSuggestion = (client) => {
        setFormData(prev => ({
            ...prev,
            client_name: client.label,
            client_id: client.value,
            contact_number: client.telephone || '',
            delivery_location: client.adresse || ''
        }));
        setClientSuggestions([]);
    };

    const handleClientChange = (e) => {
    const selectedValue = e.target.value; 
    const selectedOption = clientOptions.find(opt => opt.value === selectedValue) || null;

    setFormData(prev => ({
        ...prev,
        client_id: selectedValue,
    }));

    setSelectedClientOption(selectedOption);
    };

    const showError = (field) =>
        errors[field] && errors[field].length > 0 ? errors[field][0] : null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        setErrors({});

        let clientIdToUse = formData.client_id;
        if (!clientIdToUse && formData.client_name.trim() !== '') {
            try {
                const existingClient = clientOptions.find(
                    c => c.label.toLowerCase() === formData.client_name.toLowerCase()
                );

                if (existingClient) {
                    clientIdToUse = existingClient.value;
                } else {
                    const newClient = await clientsService.addNewClient(
                        {
                            nom: formData.client_name,
                            telephone: formData.contact_number || null,
                            adresse: formData.delivery_location || null,
                        },
                        projectId
                    );

                    clientIdToUse = newClient.data.id;

                    setClientOptions(prev => [
                        ...prev,
                        {
                            value: String(newClient.data.id),
                            label: newClient.data.nom,
                            telephone: newClient.data.telephone,
                            adresse: newClient.data.adresse,
                        }
                    ]);
                }
            } catch (error) {
                console.error("Erreur lors de la création du client :", error);
                notifyService.error("Impossible de créer le client automatiquement.");
            }
        }

    const dataToSend = {
        ...formData,
        client_id: clientIdToUse || null,
        client_name: formData.client_name || 'Non renseigné',
        contact_number: formData.contact_number || 'Non renseigné',
        delivery_date: formData.delivery_date || null,
        delivery_location: formData.delivery_location || 'Non renseigné',
        product_type: formData.product_type || 'Non renseigné',
        price: Number(formData.price),
        is_paid: formData.is_paid,
    };

    try {
        let result = null;

        if (orderData?.id) {
            result = await orderService.updateTaskCardOrder(projectId, orderData.id, dataToSend);
        } else {
            dataToSend.task_card_id = orderData.task_card_id;
            dataToSend.task_column_id = orderData.task_column_id;
            result = await orderService.createTaskCardOrder(projectId, dataToSend);
        }

        if (!isMounted.current) return;
        const updatedOrder = result.data || result;

        const updatedClientName =
            formData.client_name?.trim() !== ""
                ? formData.client_name
                : "Non renseigné";

        notifyService.success(
            <div>
                Commande N°{orderData.id} pour <strong>{updatedClientName}</strong> mise à jour avec succès.
            </div>
        );

        if (typeof onOrderUpdated === "function") {             
            onOrderUpdated({ 
                ...orderData,
                ...updatedOrder, 
                client_name: dataToSend.client_name, 
            });
        }

        handleClose();
        } catch (error) {
            if (!isMounted.current) return;
            setErrors(error?.response?.data?.errors || {});
            notifyService.error(
                <div>
                    <strong>Erreur lors de la modification.</strong>
                    <br />
                    Veuillez vérifier les champs.
                </div>
            );
        } finally {
            if (isMounted.current) setLoadSubmit(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            dialogClassName="asako__modal new-member__modal" 
            size="xl"
        >
            <Modal.Header className="header">
                <Modal.Title>
                    <h4>Modifier la Commande N°{orderData?.id}</h4>
                </Modal.Title>
                <i className="bi bi-x-lg" onClick={handleClose}></i>
            </Modal.Header>

            <Modal.Body className="form">
                {isLoading ? (
                    <div className="text-center py-5">
                        <Spinner animation="border" variant="primary" />
                        <p className="mt-2">Chargement des données...</p>
                    </div>
                ) : (
                    <Form id="modify-order-form" onSubmit={handleSubmit}>
                        <Row className="gy-4">                
                            <Col md={6} className="position-relative">
                                <FormText
                                    name="client_name"
                                    label="Nom du client"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom du client"
                                    value={formData.client_name}
                                    handleChange={handleInputChange}
                                    error={showError("client_name")}
                                />
                                    {clientSuggestions.length > 0 && (
                                        <div className="client-suggestions shadow-sm border bg-white rounded">
                                            <div className="d-flex justify-content-between align-items-center p-2 border-bottom bg-light">
                                                <strong>Suggestions</strong>
                                                    <i
                                                        className="bi bi-x-lg text-danger pointer"
                                                        onClick={() => setClientSuggestions([])}
                                                        style={{ cursor: "pointer" }}
                                                    ></i>
                                            </div>

                                            {clientSuggestions.map(client => (
                                            <div
                                                key={client.value}
                                                className="suggestion-item p-2"
                                                onClick={() => handleSelectClientSuggestion(client)}
                                            >
                                                <div className="fw-semibold">{client.label}</div>
                                                <small className="text-muted">{client.telephone || 'N° inconnu'}</small>
                                            </div>
                                            ))}
                                        </div>
                                    )}
                                </Col>
                                <Col md={6}>
                                    <FormText
                                        name="contact_number"
                                        label="Numéro du Client"
                                        classIcon="bi bi-telephone-fill"
                                        placeholder="Ex: 032 xx xxx xx"
                                        value={formData.contact_number}
                                        handleChange={handleInputChange}
                                        error={showError("contact_number")}
                                    />
                                </Col>
                        </Row>

                        <Row className="gy-4 mt-2">
                            <Col md={6}>
                                <FormText
                                    type='date'
                                    name="delivery_date"
                                    label="Date de livraison prévue"
                                    classIcon="bi bi-calendar-date"
                                    placeholder="AAAA-MM-JJ"
                                    value={formData.delivery_date}
                                    handleChange={handleInputChange}
                                    error={showError("delivery_date")}
                                    inputProps={{ type: "date" }} 
                                />
                            </Col>

                            <Col md={6}>
                                <FormText
                                    name="delivery_location"
                                    label="Lieu de livraison"
                                    classIcon="bi bi-geo-alt-fill"
                                    placeholder="Ex: Anosy, Antananarivo"
                                    value={formData.delivery_location}
                                    handleChange={handleInputChange}
                                    error={showError("delivery_location")}
                                />
                            </Col>
                        </Row>

                        <Row className="gy-4 mt-2">
                            <Col md={6}>
                                <FormText
                                    name="product_type"
                                    label="Type de produit"
                                    classIcon="bi bi-box-seam-fill"
                                    placeholder="Type de produit"
                                    value={formData.product_type}
                                    handleChange={handleInputChange}
                                    error={showError("product_type")}
                                />
                            </Col>
                            
                            {/* Prix Total */}
                            <Col md={6}>
                                <FormText
                                    name="price"
                                    label="Prix total (Ar)"
                                    classIcon="bi bi-currency-dollar"
                                    placeholder="Prix"
                                    value={formData.price ?? ""}
                                    handleChange={(e) => {
                                        const value = e.target.value;
                                        if (/^[0-9]*\.?[0-9]*$/.test(value) || value === "") {
                                            setFormData((prev) => ({ ...prev, price: value }));
                                        }
                                    }}
                                    error={showError("price")}
                                    inputProps={{
                                        type: "number",
                                        min: 0,
                                        step: "0.01",
                                        onKeyDown: (e) => {
                                            if (
                                                !(
                                                    (e.key >= "0" && e.key <= "9") ||
                                                    ["Backspace", "Tab", "Delete", "ArrowLeft", "ArrowRight", "."].includes(e.key)
                                                )
                                            ) {
                                            e.preventDefault();
                                            }
                                        },
                                    }}
                                />
                            </Col>
                        </Row>
                        
                        <Row className="gy-4 mt-2">                                                  
                            <Col md={6} className="d-flex align-items-center">
                                <Form.Group className="pt-4 mt-1">
                                    <Form.Check 
                                        type="checkbox"
                                        name="is_paid"
                                        label={`Statut de Paiement: ${formData.is_paid ? "Payé" : "Non Payé"}`}
                                        checked={formData.is_paid}
                                        onChange={handleInputChange}
                                        id="is_paid_switch"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Form>
                )}
            </Modal.Body>

            <Modal.Footer>
                <div className="w-100 d-flex flex-nowrap justify-content-center align-items-center">
                    <button
                        type="submit"
                        form="modify-order-form"
                        className="btn btn-primary d-flex justify-content-center align-items-center w-50"
                        disabled={loadSubmit || isLoading}
                    >
                        Enregistrer les modifications
                        {(loadSubmit || isLoading) && <Spinner size="sm" className="ms-2" />}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default OrderEditModal;