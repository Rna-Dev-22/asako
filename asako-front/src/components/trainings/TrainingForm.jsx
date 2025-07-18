import FormRequired from "components/FormRequired";
import ValidationError from "errors/ValidationError";
import React, { useEffect, useState } from "react";
import { Card, Col, Form, Row, Spinner } from "react-bootstrap";
import ReactQuill from "react-quill";
import teamService from "services/teamService";
import "assets/css/projects/trainings/training-form.scss";
import FormSelect from "components/FormSelect";

const TrainingForm = ({ submit, oldData }) => {
    const [formData, setFormData] = useState({
        nom: oldData?.nom || "",
        description: oldData?.description || "",
        duree_seance: oldData?.duree_seance || "",
        duree_formation: oldData?.duree_formation || "",
        rentre: oldData?.rentre || "",
        prix: oldData?.prix || "",
        avantages: oldData?.avantages || "",
        training_type_id: oldData?.training_type_id || "",
    });

    const [errors, setErrors] = useState({});
    const [onLoad, setLoad] = useState(false);
    const [types, setTypes] = useState([]);

    useEffect(() => {
        let isMounted = true;
        teamService.getTrainingTypes()
            .then((response) => {
                if (isMounted) {
                    setTypes(response.data);
                }
            })
            .catch((error) => {
                if (isMounted) {
                    setTypes([]);
                }
            });
        return () => {
            isMounted = false;
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoad(true);
        try {
            await submit(formData);
            setErrors({});
        } catch (error) {
            if (error instanceof ValidationError) {
                setErrors(error.fields);
            }
        } finally {
            setLoad(false);
        }
    };

    const showError = (field) => errors[field]?.[0] || null;

    return (
        <>
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header d-flex justify-content-between align-items-center">
                        <h1>Nouvelle Formation</h1>
                    </div>
                </div>
            </div>
            <div className="training-form-container">
                <Form onSubmit={handleSubmit}>
                    <div className="mb-2" style={{ fontSize: "0.875rem", color: "#6c757d" }}>
                        <span className="text-danger">*</span> Champs obligatoires
                    </div>
                    <Row>
                        <Col md={8}>
                            <Card className="description-card mb-4">
                                <Card.Header>
                                    <h2>Description de la formation</h2>
                                </Card.Header>
                                <Card.Body>
                                    <Form.Group className="mb-3">
                                        <Form.Label>
                                            Description <FormRequired />
                                        </Form.Label>
                                        <ReactQuill
                                            className="big-quill"
                                            placeholder="Description de la formation"
                                            value={formData.description}
                                            onChange={(value) => setFormData({ ...formData, description: value })}
                                        />
                                        {showError("description") && (
                                            <div className="invalid-feedback d-block">
                                                {showError("description")}
                                            </div>
                                        )}
                                    </Form.Group>
                                    <Form.Group className="mb-3">
                                        <Form.Label>
                                            Avantages <FormRequired />
                                        </Form.Label>
                                        <ReactQuill
                                            className="big-quill"
                                            placeholder="Avantages de la formation"
                                            value={formData.avantages}
                                            onChange={(value) => setFormData({ ...formData, avantages: value })}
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
                            <Card className="info-card">
                                <Card.Header>
                                    <h2>Informations générales</h2>
                                </Card.Header>
                                <Card.Body>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Nom de la formation <FormRequired /></Form.Label>
                                        <Form.Control
                                            placeholder="Nom de la formation"
                                            value={formData.nom}
                                            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                            isInvalid={!!showError("nom")}
                                        />
                                        <Form.Control.Feedback type="invalid">{showError("nom")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Durée de la séance <FormRequired /></Form.Label>
                                        <Form.Control
                                            placeholder="Durée de la séance"
                                            value={formData.duree_seance}
                                            onChange={(e) => setFormData({ ...formData, duree_seance: e.target.value })}
                                            isInvalid={!!showError("duree_seance")}
                                        />
                                        <Form.Control.Feedback type="invalid">{showError("duree_seance")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Durée de la formation <FormRequired /></Form.Label>
                                        <Form.Control
                                            placeholder="Durée de la formation"
                                            value={formData.duree_formation}
                                            onChange={(e) => setFormData({ ...formData, duree_formation: e.target.value })}
                                            isInvalid={!!showError("duree_formation")}
                                        />
                                        <Form.Control.Feedback type="invalid">{showError("duree_formation")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Date de rentrée <FormRequired /></Form.Label>
                                        <Form.Control
                                            type="date"
                                            value={formData.rentre}
                                            onChange={(e) => setFormData({ ...formData, rentre: e.target.value })}
                                            isInvalid={!!showError("rentre")}
                                        />
                                        <Form.Control.Feedback type="invalid">{showError("rentre")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Prix <FormRequired /></Form.Label>
                                        <Form.Control
                                            type="number"
                                            min={0}
                                            step={1}
                                            value={formData.prix}
                                            placeholder="Prix (Ariary)"
                                            onChange={(e) => setFormData({ ...formData, prix: e.target.value })}
                                            isInvalid={!!showError("prix")}
                                        />
                                        <Form.Control.Feedback type="invalid">{showError("prix")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Type de formation <FormRequired /></Form.Label>
                                        <FormSelect
                                            name="training_type_id"
                                            placeholder="Sélectionner un type"
                                            error={showError("training_type_id")}
                                            options={types.map((type) => ({
                                                label: type.nom_type,
                                                value: type.id,
                                            }))}
                                            handleChange={({ target: { name, value } }) =>
                                                setFormData((prev) => ({ ...prev, [name]: value }))
                                            }
                                            value={formData.training_type_id}
                                        />


                                        <Form.Control.Feedback type="invalid">{showError("training_type_id")}</Form.Control.Feedback>
                                    </Form.Group>

                                    <button type="submit" className="asako-btn asako-btn-primary" disabled={onLoad}>
                                        Enregistrer {onLoad && <Spinner size="sm" />}
                                    </button>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Form>
            </div>
        </>
    );
};

export default TrainingForm;
