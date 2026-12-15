import React, { useState, useEffect } from "react";
import { Modal, Form, Row, Col, Spinner, Table, Button } from "react-bootstrap";
import teamService from "services/teamService";
import FormText from "components/FormText.jsx";
import Select from "react-select";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";
import FormRequired from "components/FormRequired";
import promotionService from "services/promotionService";

const MAX_TRAINING_OPTIONS = 1000;

const defaultForm = {
    last_name: "",
    first_name: "",
    phone: "",
    is_phone_whatsapp: false,
    email: "",
    birth_date: "",
    remark: "",
    facebook_name: "",
    facebook_link: "",
    training_promotion_rows: [{ training_id: null, promotion_id: null }],
};

const ModifyStudentModal = ({ show, setShow, student, loadData, onSuccess, onError, projectId }) => {
    const [form, setForm] = useState(defaultForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const [trainingOptions, setTrainingOptions] = useState([]);
    const [promotionsByRow, setPromotionsByRow] = useState({});
    const [loadingPromotionsByRow, setLoadingPromotionsByRow] = useState({});
    const [bootstrapLoading, setBootstrapLoading] = useState(false);

    useEffect(() => {
        const bootstrap = async () => {
            if (!show || !student) return;
            setErrors({});
            setBootstrapLoading(true);

            let loadedTrainingOptions = [];
            try {
                const res = await teamService.getTrainingOptions(MAX_TRAINING_OPTIONS, projectId);
                const items = Array.isArray(res?.data) ? res.data : [];
                loadedTrainingOptions = items.map((training) => ({ value: training.id, label: training.nom }));
                setTrainingOptions(loadedTrainingOptions);
            } catch {
                setTrainingOptions([]);
            }

            try {
                const detail = await teamService.getStudentById(projectId, student.id);
                const s = detail || student;
                const trainings = Array.isArray(s?.trainings) ? s.trainings : [];
                const promotions = Array.isArray(s?.promotions) ? s.promotions : [];

                setForm({
                    last_name: s.last_name || "",
                    first_name: s.first_name || "",
                    phone: s.phone || "",
                    is_phone_whatsapp: s.is_phone_whatsapp,
                    email: s.email || "",
                    birth_date: s.birth_date || "",
                    remark: s.remark || "",
                    facebook_name: s.facebook_name || "",
                    facebook_link: s.facebook_link || "",
                    training_promotion_rows: (() => {
                        if (trainings.length > 0) {
                            return trainings.map((training) => {
                                const promo = promotions.find(
                                    (promotion) => Number(promotion.training_id) === Number(training.id),
                                );
                                return {
                                    training_id: training.id,
                                    promotion_id: promo?.id || null,
                                };
                            });
                        }
                        if (promotions.length > 0) {
                            return promotions.map((promo) => ({
                                training_id: promo.training?.id || promo.training_id || null,
                                promotion_id: promo.id || null,
                            }));
                        }
                        return [{ training_id: null, promotion_id: null }];
                    })(),
                });

                const newPromotionsByRow = {};

                if (trainings.length > 0) {
                    for (let i = 0; i < trainings.length; i++) {
                        try {
                            const promos = await promotionService.getPromotionsByTraining(trainings[i].id, projectId);
                            newPromotionsByRow[i] = promos.map((p) => ({ value: p.id, label: p.nom }));
                        } catch {
                            newPromotionsByRow[i] = [];
                        }
                    }
                } else if (promotions.length > 0) {
                    for (let i = 0; i < promotions.length; i++) {
                        const trainingId = promotions[i].training?.id || promotions[i].training_id;
                        if (trainingId) {
                            try {
                                const promos = await promotionService.getPromotionsByTraining(trainingId, projectId);
                                newPromotionsByRow[i] = promos.map((promo) => ({ value: promo.id, label: promo.nom }));
                            } catch {
                                newPromotionsByRow[i] = [];
                            }
                        }
                    }
                }

                setPromotionsByRow(newPromotionsByRow);
            } catch (e) {
                console.error("Erreur bootstrap:", e);
                setForm((prev) => ({
                    ...prev,
                    training_promotion_rows: [{ training_id: null, promotion_id: null }],
                }));
            }
        };

        bootstrap();
        setBootstrapLoading(false);
    }, [show, student, projectId]);

    const handleChange = (e) => {
        e.preventDefault();
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const addTrainingRow = () => {
        setForm((form) => ({
            ...form,
            training_promotion_rows: [...form.training_promotion_rows, { training_id: null, promotion_id: null }],
        }));
    };

    const removeTrainingRow = (idx) => {
        if (form.training_promotion_rows.length <= 1) return;
        setForm((form) => ({
            ...form,
            training_promotion_rows: form.training_promotion_rows.filter((_, i) => i !== idx),
        }));
        setPromotionsByRow((prev) => {
            const updated = { ...prev };
            delete updated[idx];
            return updated;
        });
    };

    const handleTrainingChange = async (idx, selectedOption) => {
        const rows = [...form.training_promotion_rows];
        rows[idx] = { training_id: selectedOption?.value || null, promotion_id: null };
        setForm((form) => ({ ...form, training_promotion_rows: rows }));

        if (!selectedOption) {
            setPromotionsByRow((prev) => ({ ...prev, [idx]: [] }));
            return;
        }

        setLoadingPromotionsByRow((prev) => ({ ...prev, [idx]: true }));
        try {
            const promos = await promotionService.getPromotionsByTraining(selectedOption.value, projectId);
            setPromotionsByRow((prev) => ({
                ...prev,
                [idx]: promos.map((promo) => ({ value: promo.id, label: promo.nom })),
            }));
        } catch {
            setPromotionsByRow((prev) => ({ ...prev, [idx]: [] }));
        } finally {
            setLoadingPromotionsByRow((prev) => ({ ...prev, [idx]: false }));
        }
    };

    const handlePromotionChange = (idx, selectedOption) => {
        const rows = [...form.training_promotion_rows];
        rows[idx] = { ...rows[idx], promotion_id: selectedOption?.value || null };
        setForm((form) => ({ ...form, training_promotion_rows: rows }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const validationErrors = {};
        if (!form.last_name.trim()) validationErrors.last_name = "Veuillez remplir ce champ";
        if (!form.first_name.trim()) validationErrors.first_name = "Veuillez remplir ce champ";
        if (!form.birth_date) validationErrors.birth_date = "Veuillez remplir ce champ";

        const hasIncompleteRow = form.training_promotion_rows.some((row) => !row.training_id || !row.promotion_id);
        if (hasIncompleteRow) {
            validationErrors.training_promotion_rows = "Veuillez sélectionner au moins une formation et une promotion";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            setLoading(false);
            return;
        }

        try {
            const training_ids = form.training_promotion_rows
                .filter((row) => row.training_id)
                .map((row) => row.training_id);

            await teamService.updateStudent(projectId, student.id, {
                ...form,
                training_ids,
            });

            const detail = await teamService.getStudentById(projectId, student.id);
            const oldPromotions = Array.isArray(detail?.promotions) ? detail.promotions : [];

            for (const oldPromo of oldPromotions) {
                await promotionService.removeStudentFromPromotion(oldPromo.id, student.id, projectId);
            }

            const promotionRows = form.training_promotion_rows.filter((row) => row.promotion_id);
            for (const row of promotionRows) {
                await promotionService.addStudentToPromotion(row.promotion_id, student.id, projectId);
            }

            setShow(false);
            if (typeof onSuccess === "function") onSuccess();
            if (typeof loadData === "function") loadData();
        } catch (error) {
            if (error.response && error.response.status === 422) {
                const backendErrors = error.response.data?.errors || {};
                setErrors((f) => ({
                    ...f,
                    ...backendErrors,
                }));
            } else {
                setErrors({ general: "Erreur lors de la modification de l'apprenant." });
            }
        } finally {
            setLoading(false);
        }
    };

    const showError = (field) => {
        const err = errors[field];
        if (!err) return null;
        return Array.isArray(err) ? err[0] : err;
    };

    return (
        <Modal
            show={show}
            onHide={() => setShow(false)}
            centered
            dialogClassName="asako__modal new-member__modal"
            size="xl"
        >
            <Modal.Header className="header">
                <Modal.Title>
                    <h4>Modifier l’apprenant</h4>
                </Modal.Title>
                <i className="bi bi-x-lg asako-btn-close" onClick={() => setShow(false)}></i>
            </Modal.Header>
            <Modal.Body className="form">
                {bootstrapLoading ? (
                    <div className="d-flex justify-content-center align-items-center py-5">
                        <Spinner animation="border" style={{ color: "var(--primary-color)" }} />
                        <span className="ms-3">Chargement des données...</span>
                    </div>
                ) : (
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="last_name"
                                    label="Nom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom"
                                    value={form.last_name}
                                    handleChange={handleChange}
                                    error={showError("last_name")}
                                    required
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="first_name"
                                    label="Prénom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Prénom"
                                    value={form.first_name}
                                    handleChange={handleChange}
                                    error={showError("first_name")}
                                    required
                                />
                            </Col>
                            <Col md={12} className="mb-2">
                                <Form.Label>
                                    <i className="bi bi-collection-fill"></i> <span>Formations & Promotions</span>
                                </Form.Label>
                            </Col>
                            <Table bordered hover size="sm" className="mb-2">
                                <thead>
                                    <tr>
                                        <th>
                                            Formation <FormRequired />
                                        </th>
                                        <th>
                                            Promotion <FormRequired />
                                        </th>
                                        <th className="action">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {form.training_promotion_rows.map((row, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <Select
                                                    placeholder="Sélectionner une formation"
                                                    options={trainingOptions}
                                                    value={
                                                        trainingOptions.find((o) => o.value === row.training_id) || null
                                                    }
                                                    onChange={(selected) => handleTrainingChange(idx, selected)}
                                                    classNamePrefix="select"
                                                    isClearable
                                                />
                                            </td>
                                            <td>
                                                {loadingPromotionsByRow[idx] ? (
                                                    <div className="d-flex align-items-center gap-2 p-2">
                                                        <Spinner size="sm" /> Chargement...
                                                    </div>
                                                ) : (
                                                    <Select
                                                        placeholder="Sélectionner une promotion"
                                                        options={promotionsByRow[idx] || []}
                                                        value={
                                                            (promotionsByRow[idx] || []).find(
                                                                (o) => o.value === row.promotion_id,
                                                            ) || null
                                                        }
                                                        onChange={(selected) => handlePromotionChange(idx, selected)}
                                                        classNamePrefix="select"
                                                        isClearable
                                                        isDisabled={!row.training_id}
                                                        noOptionsMessage={() => "Aucune promotion disponible"}
                                                    />
                                                )}
                                            </td>
                                            <td className="action">
                                                <button
                                                    type="button"
                                                    className="asako-btn-icon asako-btn-danger"
                                                    onClick={() => removeTrainingRow(idx)}
                                                    disabled={form.training_promotion_rows.length <= 1}
                                                >
                                                    <i className="bi bi-dash-circle"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                            {errors.training_promotion_rows && (
                                <Col xs={12} className="mb-2">
                                    <span className="danger-color small mb-0">
                                        <i className="bi bi-exclamation-circle mr-2"></i>
                                        {errors.training_promotion_rows}
                                    </span>
                                </Col>
                            )}
                            <Col xs={12} className="mb-3 d-flex justify-content-start">
                                <Button variant="outline-primary" onClick={addTrainingRow}>
                                    <i className="bi bi-plus-circle btn-icon-spacer"></i>
                                    Ajouter une formation
                                </Button>
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="phone"
                                    label="Téléphone"
                                    classIcon="bi bi-phone-fill"
                                    placeholder="03X XX XXX XX"
                                    value={formatPhoneNumberMGA(form.phone)}
                                    handleChange={handleChange}
                                    error={showError("phone")}
                                />
                                <Form.Check
                                    name="is_phone_whatsapp"
                                    type="switch"
                                    label="WhatsApp"
                                    checked={form.is_phone_whatsapp}
                                    onChange={handleChange}
                                    className="mb-3 text-nowrap"
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="email"
                                    label="Email"
                                    classIcon="bi bi-envelope-fill"
                                    placeholder="Adresse e-mail valide"
                                    value={form.email}
                                    handleChange={handleChange}
                                    error={showError("email")}
                                    type="email"
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="birth_date"
                                    label="Date de naissance"
                                    classIcon="bi bi-calendar-event"
                                    placeholder="AAAA-MM-JJ"
                                    value={form.birth_date}
                                    handleChange={handleChange}
                                    error={showError("birth_date")}
                                    type="date"
                                    required
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="remark"
                                    label="Remarque"
                                    classIcon="bi bi-card-text"
                                    placeholder="Remarque éventuelle"
                                    value={form.remark}
                                    handleChange={handleChange}
                                    error={showError("remark")}
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_name"
                                    label="Nom Facebook"
                                    classIcon="bi bi-facebook"
                                    placeholder="Nom Facebook"
                                    value={form.facebook_name}
                                    handleChange={handleChange}
                                    error={showError("facebook_name")}
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_link"
                                    label="Lien Facebook"
                                    classIcon="bi bi-link-45deg"
                                    placeholder="Lien Facebook"
                                    value={form.facebook_link}
                                    handleChange={handleChange}
                                    error={showError("facebook_link")}
                                />
                            </Col>
                        </Row>
                        {errors.general && <p className="danger-color">{errors.general}</p>}
                        <div className="d-flex justify-content-center">
                            <button className="asako-btn asako-btn-primary btn-wide" disabled={loading}>
                                Enregistrer {loading && <Spinner size="sm" />}
                            </button>
                        </div>
                    </Form>
                )}
            </Modal.Body>
        </Modal>
    );
};

export default ModifyStudentModal;
