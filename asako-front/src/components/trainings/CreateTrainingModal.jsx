import React, { useEffect, useState } from "react";
import { Modal, Form, Row, Col, Card, Spinner } from "react-bootstrap";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import FormRequired from "components/FormRequired";
import ValidationError from "errors/ValidationError";
import FormSelect from "components/FormSelect";
import teamService from "services/teamService";
import "assets/css/projects/trainings/create-training-modal.scss";

const CreateTrainingModal = ({ show, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        nom: "",
        description: "",
        duree_seance: "",
        duree_formation: "",
        rentre: "",
        prix: "",
        avantages: "",
        training_type_id: "",
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [types, setTypes] = useState([]);

    useEffect(() => {
        let isMounted = true;
        teamService.getTrainingTypes()
            .then((response) => {
                if (isMounted) setTypes(response.data || []);
            })
            .catch(() => { if (isMounted) setTypes([]); });
        if (show) {
            setFormData({
                nom: "",
                description: "",
                duree_seance: "",
                duree_formation: "",
                rentre: "",
                prix: "",
                avantages: "",
                training_type_id: "",
            });
            setErrors({});
        }
        return () => { isMounted = false; };
    }, [show]);

    const showError = (field) => errors[field];

    const validateFields = () => {
        const requiredFields = [
            "nom",
            "description",
            "duree_seance",
            "duree_formation",
            "rentre",
            "prix",
            "avantages",
            "training_type_id"
        ];
        const newErrors = {};
        requiredFields.forEach((field) => {
            if (
                (field === "description" || field === "avantages")
                    ? !formData[field] || formData[field] === "<p><br></p>"
                    : !formData[field]
            ) {
                newErrors[field] = "Veuillez remplir ce champ";
            }
        });
        return newErrors;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleQuillChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validateFields();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        setLoading(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            if (error instanceof ValidationError) setErrors(error.fields);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={onClose}
            size="xl"
            centered
            backdrop="static"
            dialogClassName="asako__modal"
        >
            <Modal.Header className="header">
                <Modal.Title>Nouvelle Formation</Modal.Title>
                <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: "pointer" }}></i>
            </Modal.Header>
            <Modal.Body style={{ backgroundColor: "var(--neutral-color)", padding: 25 }}>
                <div className="training-form-container">
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={8}>
                                <div className="required-note">
                                    <span className="required-star">*</span>
                                    <span className="required-label">champs obligatoires</span>
                                </div>
                                <Card className="mb-4">
                                    <Card.Header>
                                        <h2>Description</h2>
                                    </Card.Header>
                                    <Card.Body>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Description <FormRequired /></Form.Label>
                                            <ReactQuill
                                                className="big-quill"
                                                placeholder="Description de la formation"
                                                value={formData.description}
                                                onChange={val => handleQuillChange("description", val)}
                                            />
                                            {showError("description") && (
                                                <div className="invalid-feedback d-block">{showError("description")}</div>
                                            )}
                                        </Form.Group>
                                        <Form.Group>
                                            <Form.Label>Avantages <FormRequired /></Form.Label>
                                            <ReactQuill
                                                className="big-quill"
                                                placeholder="Avantages de la formation"
                                                value={formData.avantages}
                                                onChange={val => handleQuillChange("avantages", val)}
                                            />
                                            {showError("avantages") && (
                                                <div className="invalid-feedback d-block">{showError("avantages")}</div>
                                            )}
                                        </Form.Group>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col md={4}>
                                <div className="required-note">
                                    <span className="required-star">*</span>
                                    <span className="required-label">champs obligatoires</span>
                                </div>
                                <Card>
                                    <Card.Header>
                                        <h2>Informations générales</h2>
                                    </Card.Header>
                                    <Card.Body>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nom de la formation <FormRequired /></Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="nom"
                                                value={formData.nom}
                                                onChange={handleChange}
                                                isInvalid={!!showError("nom")}
                                                placeholder="Nom de la formation"
                                            />
                                            <Form.Control.Feedback type="invalid">{showError("nom")}</Form.Control.Feedback>
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Durée de la séance <FormRequired /></Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="duree_seance"
                                                value={formData.duree_seance}
                                                onChange={handleChange}
                                                isInvalid={!!showError("duree_seance")}
                                                placeholder="Durée d'une séance"
                                            />
                                            <Form.Control.Feedback type="invalid">{showError("duree_seance")}</Form.Control.Feedback>
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Durée de la formation <FormRequired /></Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="duree_formation"
                                                value={formData.duree_formation}
                                                onChange={handleChange}
                                                isInvalid={!!showError("duree_formation")}
                                                placeholder="Durée totale de la formation"
                                            />
                                            <Form.Control.Feedback type="invalid">{showError("duree_formation")}</Form.Control.Feedback>
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Date de rentrée <FormRequired /></Form.Label>
                                            <Form.Control
                                                type="date"
                                                name="rentre"
                                                value={formData.rentre}
                                                onChange={handleChange}
                                                isInvalid={!!showError("rentre")}
                                            />
                                            <Form.Control.Feedback type="invalid">{showError("rentre")}</Form.Control.Feedback>
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Prix <FormRequired /></Form.Label>
                                            <Form.Control
                                                type="number"
                                                name="prix"
                                                min={0}
                                                step={1}
                                                value={formData.prix}
                                                onChange={handleChange}
                                                isInvalid={!!showError("prix")}
                                                placeholder="Prix de la formation en ariary"
                                            />
                                            <Form.Control.Feedback type="invalid">{showError("prix")}</Form.Control.Feedback>
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Type de formation <FormRequired /></Form.Label>
                                            <FormSelect
                                                name="training_type_id"
                                                placeholder="Sélectionner un type"
                                                value={formData.training_type_id}
                                                error={showError("training_type_id")}
                                                options={types.map(type => ({
                                                    label: type.nom_type,
                                                    value: type.id,
                                                }))}
                                                handleChange={({ target: { name, value } }) => {
                                                    setFormData(prev => ({ ...prev, [name]: value }));
                                                    setErrors(prev => ({ ...prev, [name]: undefined }));
                                                }}
                                            />
                                            {showError("training_type_id") && (
                                                <div className="invalid-feedback d-block">{showError("training_type_id")}</div>
                                            )}
                                        </Form.Group>
                                        <button
                                            type="submit"
                                            className="asako-btn asako-btn-primary w-100"
                                            disabled={loading}
                                        >
                                            Créer {loading && <Spinner size="sm" />}
                                        </button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </Form>
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default CreateTrainingModal;
