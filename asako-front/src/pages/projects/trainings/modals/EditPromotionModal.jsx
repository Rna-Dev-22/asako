import React, { useState, useEffect } from "react";
import { Modal, Form, Spinner } from "react-bootstrap";
import FormRequired from "components/FormRequired";

const EditPromotionModal = ({ show, onClose, promotion, onSave, isSaving }) => {
    const [name, setName] = useState("");
    const [rentree, setRentree] = useState("");
    const [prix, setPrix] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (promotion) {
            setName(promotion.nom || "");
            setRentree(promotion.rentree ? promotion.rentree.split("T")[0] : "");
            setPrix(promotion.prix ?? "");
            setErrors({});
        }
    }, [promotion]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const validationErrors = {};
        if (!name.trim()) validationErrors.name = "Le nom de la promotion est obligatoire";
        if (!prix || parseInt(prix) <= 0) validationErrors.prix = "Le prix est obligatoire";

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        onSave(promotion.id, name.trim(), rentree, parseInt(prix));
    };

    const handleNameChange = (e) => {
        setName(e.target.value);
        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
    };

    const handlePrixChange = (e) => {
        setPrix(e.target.value);
        if (errors.prix) setErrors((prev) => ({ ...prev, prix: undefined }));
    };

    return (
        <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal" size="md">
            <Modal.Header className="header">
                <div className="training-header-title">
                    <strong>Modifier : {promotion?.nom}</strong>
                </div>
                <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: "pointer" }} />
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    <Form.Group controlId="editPromotionName">
                        <Form.Label>
                            Nouveau nom de la promotion <FormRequired />
                        </Form.Label>
                        <Form.Control
                            type="text"
                            value={name}
                            onChange={handleNameChange}
                            disabled={isSaving}
                            autoFocus
                            isInvalid={!!errors.name}
                        />
                        <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>

                        <Form.Label className="mt-2">Rentrée</Form.Label>
                        <Form.Control
                            type="date"
                            value={rentree}
                            onChange={(e) => setRentree(e.target.value)}
                            disabled={isSaving}
                            required
                        />

                        <Form.Label className="mt-2">
                            Prix (Ar) <FormRequired />
                        </Form.Label>
                        <Form.Control
                            type="number"
                            value={prix}
                            onChange={handlePrixChange}
                            disabled={isSaving}
                            placeholder="Prix"
                            min="0"
                            isInvalid={!!errors.prix}
                        />
                        <Form.Control.Feedback type="invalid">{errors.prix}</Form.Control.Feedback>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <button className="asako-btn asako-btn-secondary" onClick={onClose} type="button">
                        Annuler
                    </button>
                    <button className="asako-btn asako-btn-primary" type="submit" disabled={isSaving}>
                        {isSaving ? (
                            <>
                                Enregistrement <Spinner size="sm" className="ms-2" />
                            </>
                        ) : (
                            "Enregistrer"
                        )}
                    </button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default EditPromotionModal;
