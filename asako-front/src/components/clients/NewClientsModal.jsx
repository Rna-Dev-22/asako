import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner } from "react-bootstrap";
import FormText from "components/FormText.jsx";
import clientsService from "services/clientsService";
import notifyService from "services/notifyService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const initialFormData = {
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    adresse: "",
};

const NewClientsModal = ({ projectId, loadData, onLoad, clientToEdit = null }) => {
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (clientToEdit) {
            setFormData({
                ...initialFormData,
                ...clientToEdit,
            });
        } else {
            setFormData(initialFormData);
        }
    }, [clientToEdit]);

    const handleShow = () => {
        setShow(true);
        if (onLoad) onLoad(true);
        setTimeout(() => onLoad && onLoad(false), 300);
    };

    const handleClose = () => {
        setShow(false);
        if (onLoad) onLoad(false);
        setFormData(initialFormData);
        setErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        if (onLoad) onLoad(true);
        setErrors({});

        if (!formData.nom || !formData.nom.trim()) {
            setErrors({ nom: ["Nom requis"] });
            setLoadSubmit(false);
            if (onLoad) onLoad(false);
            return;
        }

        try {
            if (clientToEdit) {
                await clientsService.updateClient(formData, clientToEdit.id, projectId);
                notifyService.success(
                    <div>
                        <strong>{formData.nom}</strong> a été mis à jour avec succès.
                    </div>,
                );
            } else {
                await clientsService.addNewClient(formData, projectId);
                notifyService.success(
                    <div>
                        <strong>{formData.nom}</strong> a été ajouté avec succès.
                    </div>,
                );
            }
            loadData();
            handleClose();
        } catch (error) {
            setErrors(error.response?.data?.errors || { general: "Une erreur est survenue." });
        } finally {
            setLoadSubmit(false);
            if (onLoad) onLoad(false);
        }
    };

    const showError = (field) => errors[field]?.[0] || errors.general || null;

    return (
        <>
            <button className="asako-btn asako-btn-primary" onClick={handleShow}>
                {clientToEdit ? "Modifier le client" : "Ajouter un nouveau client"}
            </button>

            <Modal show={show} centered dialogClassName="asako__modal new-client__modal">
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>{clientToEdit ? "Modifier le client" : "Ajouter un nouveau client"}</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>

                <Modal.Body className="form">
                    <Form onSubmit={handleSubmit}>
                        {/* Ligne 1 : Nom */}
                        <Row className="gy-4">
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="nom"
                                    label="Nom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom"
                                    value={formData.nom}
                                    handleChange={handleInputChange}
                                    error={showError("nom")}
                                    autoFocus
                                    required
                                />
                            </Col>
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="prenom"
                                    label="Prenom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Prenom"
                                    value={formData.prenom}
                                    handleChange={handleInputChange}
                                    error={showError("prenom")}
                                    autoFocus
                                />
                            </Col>
                        </Row>

                        {/* Ligne 2 : Email / Téléphone */}
                        <Row className="gy-4 mt-3">
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="email"
                                    label="Email"
                                    classIcon="bi bi-envelope-fill"
                                    placeholder="Adresse électronique"
                                    value={formData.email}
                                    handleChange={handleInputChange}
                                    error={showError("email")}
                                />
                            </Col>
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="telephone"
                                    label="Téléphone"
                                    classIcon="bi bi-phone-fill"
                                    placeholder="03X XX XXX XX"
                                    value={formatPhoneNumberMGA(formData.telephone)}
                                    handleChange={handleInputChange}
                                    error={showError("telephone")}
                                />
                            </Col>
                        </Row>

                        {/* Ligne 3 : Adresse */}
                        <Row className="gy-4 mt-3">
                            <Col md={12} className="mb-0">
                                <FormText
                                    name="adresse"
                                    label="Adresse"
                                    classIcon="bi bi-geo-alt-fill"
                                    placeholder="Adresse"
                                    value={formData.adresse}
                                    handleChange={handleInputChange}
                                    error={showError("adresse")}
                                />
                            </Col>
                        </Row>

                        <div className="d-flex justify-content-center mt-4">
                            <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>
                                Enregistrer {loadSubmit && <Spinner size="sm" />}
                            </button>
                        </div>

                        {errors.general && <p className="client-error-message">{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default NewClientsModal;
