import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Modal, Button, Form, Spinner, Alert, Row, Col } from 'react-bootstrap';
import FormText from 'components/FormText.jsx'; 
import FormSelect from 'components/FormSelect.jsx'; 
import clientsService from 'services/clientsService';
import orderService from 'services/orderService';
import notifyService from 'services/notifyService';

const OrderEditModal = ({ show, handleClose, orderData, projectId, loadData }) => {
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
                    client_name: orderData.client_name || '',
                    contact_number: orderData.contact_number || '',
                    delivery_date: orderData.delivery_date || '', 
                    delivery_location: orderData.delivery_location || '',
                    product_type: orderData.product_type || '',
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
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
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

        const dataToSend = {
            ...formData,
            client_id: formData.client_id || null,
            price: Number(formData.price),
            is_paid: formData.is_paid,
            delivery_date: formData.delivery_date || null,
        };

        try {
        if (orderData?.id) {
             await orderService.updateTaskCardOrder(projectId, orderData.id, dataToSend);
        } else {
             dataToSend.task_card_id = orderData.task_card_id; 
             dataToSend.task_column_id = orderData.task_column_id;
             await orderService.createTaskCardOrder(projectId, dataToSend); 
        }

        if (!isMounted.current) return;
            
            notifyService.success(
                <div>
                    Commande #{orderData.id} pour{" "}
                    <strong>{formData.client_id ? selectedClientOption?.label : formData.client_name}</strong>{" "}
                    mise à jour avec succès.
                </div>
            );
            
            if (typeof loadData === "function") loadData(); 
            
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
                    <h4>Modifier la Commande #{orderData?.id}</h4>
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
                            <Col md={6}>
                                <FormSelect
                                    name="client_id"
                                    label="Client de la Base de Données (Optionnel)"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Sélectionner un client"
                                    error={showError("client_id")}
                                    options={clientOptions}
                                    handleChange={handleClientChange}
                                    value={formData.client_id} 
                                    isClearable={true}
                                />
                            </Col>
                            
                            <Col md={6}>
                                <FormText
                                    name="client_name"
                                    label="Nom du Client (Texte Libre)"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom du client"
                                    value={formData.client_name}
                                    handleChange={handleInputChange}
                                    error={showError("client_name")}
                                />
                            </Col>
                        </Row>

                        <Row className="gy-4 mt-2">
                            <Col md={6}>
                                <FormText
                                    name="delivery_date"
                                    label="Date de Livraison Prévue"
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
                                    label="Lieu de Livraison"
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
                                    name="contact_number"
                                    label="Numéro de Contact"
                                    classIcon="bi bi-phone-fill"
                                    placeholder="Ex: 032 xx xxx xx"
                                    value={formData.contact_number}
                                    handleChange={handleInputChange}
                                    error={showError("contact_number")}
                                />
                            </Col>
                            
                            {/* Prix Total */}
                            <Col md={6}>
                                <FormText
                                    name="price"
                                    label="Prix Total (Ar)"
                                    classIcon="bi bi-currency-dollar"
                                    placeholder="Prix"
                                    value={formData.price ?? 0}
                                    handleChange={handleInputChange}
                                    error={showError("price")}
                                    inputProps={{ type: "number", min: 0, step: "0.01" }}
                                />
                            </Col>
                        </Row>
                        
                        <Row className="gy-4 mt-2">
                            <Col md={6}>
                                <FormText
                                    name="product_type"
                                    label="Type de Produit"
                                    classIcon="bi bi-box-seam-fill"
                                    placeholder="Type de produit"
                                    value={formData.product_type}
                                    handleChange={handleInputChange}
                                    error={showError("product_type")}
                                />
                            </Col>
                            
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