import React, { useEffect, useState } from "react";
import { Modal, Form, Row, Col, Card, Spinner } from "react-bootstrap";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import FormRequired from "components/FormRequired";
import ValidationError from "errors/ValidationError";
import FormSelect from "components/FormSelect";

const ModifyTrainingModal = ({ show, onClose, onSave, training = {}, trainingTypes = [] }) => {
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

    useEffect(() => {
        if (show && training) {
            setFormData({
                nom: training.nom || "",
                description: training.description || "",
                duree_seance: training.duree_seance || "",
                duree_formation: training.duree_formation || "",
                rentre: training.rentre ? training.rentre.split("T")[0] : "",
                prix: training.prix || "",
                avantages: training.avantages || "",
                training_type_id: training.training_type_id || training.training_type?.id || "",
            });
            setErrors({});
        }
    }, [show, training]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const showError = (field) => errors[field]?.[0] || null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave({ ...training, ...formData });
            onClose();
        } catch (err) {
            if (err instanceof ValidationError) {
                setErrors(err.fields);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setErrors({});
        onClose();
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="xl"
            centered
            backdrop="static"
            dialogClassName="asako__modal"
        >
            <Modal.Header className="header">
                <Modal.Title>Modifier la formation</Modal.Title>
                <i className="bi bi-x-lg" onClick={handleClose}></i>
            </Modal.Header>

            <Modal.Body style={{ backgroundColor: "#f1f5fb", padding: 25 }}>
                <Form onSubmit={handleSubmit}>
                    <Row>
                        <Col md={8}>
                            <Card className="mb-4">
                                <Card.Header>
                                    <h2 style={{ fontSize: "1.4rem" }}>Description</h2>
                                </Card.Header>
                                <Card.Body>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Description<FormRequired /></Form.Label>
                                        <ReactQuill
                                            className="big-quill"
                                            value={formData.description}
                                            onChange={(val) =>
                                                setFormData((prev) => ({ ...prev, description: val }))
                                            }
                                        />
                                        {showError("description") && (
                                            <div className="invalid-feedback d-block">
                                                {showError("description")}
                                            </div>
                                        )}
                                    </Form.Group>

                                    <Form.Group>
                                        <Form.Label>Avantages</Form.Label>
                                        <ReactQuill
                                            className="big-quill"
                                            value={formData.avantages}
                                            onChange={(val) =>
                                                setFormData((prev) => ({ ...prev, avantages: val }))
                                            }
                                        />
                                        {showError("avantages") && (
                                            <div className="invalid-feedback d-block">
                                                {showError("avantages")}
                                            </div>
                                        )}
                                    </Form.Group>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card>
                                <Card.Header>
                                    <h2 style={{ fontSize: "1.4rem" }}>Informations générales</h2>
                                </Card.Header>
                                <Card.Body>
                                    {[
                                        { name: "nom", label: "Nom de la formation", type: "text" },
                                        { name: "duree_seance", label: "Durée de la séance", type: "text" },
                                        { name: "duree_formation", label: "Durée de la formation", type: "text" },
                                        { name: "rentre", label: "Date de rentrée", type: "date" },
                                        { name: "prix", label: "Prix", type: "number" },
                                    ].map(({ name, label, type }) => (
                                        <Form.Group key={name} className="mb-3">
                                            <Form.Label>{label} <FormRequired /></Form.Label>
                                            <Form.Control
                                                type={type}
                                                name={name}
                                                value={formData[name]}
                                                onChange={handleChange}
                                                isInvalid={!!showError(name)}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {showError(name)}
                                            </Form.Control.Feedback>
                                        </Form.Group>
                                    ))}

                                    <Form.Group className="mb-3">
                                        <Form.Label>
                                            Type de formation <FormRequired />
                                        </Form.Label>
                                        <FormSelect
                                            name="training_type_id"
                                            placeholder="Sélectionner un type"
                                            value={formData.training_type_id}
                                            error={showError("training_type_id")}
                                            options={trainingTypes.map((type) => ({
                                                label: type.nom_type,
                                                value: type.id,
                                            }))}
                                            handleChange={({ target: { name, value } }) =>
                                                setFormData((prev) => ({ ...prev, [name]: value }))
                                            }
                                        />
                                        {showError("training_type_id") && (
                                            <div className="invalid-feedback d-block">
                                                {showError("training_type_id")}
                                            </div>
                                        )}
                                    </Form.Group>

                                    <button
                                        type="submit"
                                        className="asako-btn asako-btn-primary w-100"
                                        disabled={loading}
                                    >
                                        Modifier {loading && <Spinner size="sm" />}
                                    </button>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default ModifyTrainingModal;
