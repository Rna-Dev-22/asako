import React, { useEffect, useState } from "react";
import { Modal, Row, Col, Spinner, Table, Form } from "react-bootstrap";
import teamService from "services/teamService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const InfoStudentModal = ({ show, setShow, student, projectId }) => {
    const [studentDetails, setStudentDetails] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!show || !student?.id) return;

        let cancelled = false;

        const loadStudent = async () => {
            setLoading(true);
            setStudentDetails(null);

            try {
                const detail = await teamService.getStudentById(projectId, student.id);

                if (!cancelled) {
                    setStudentDetails(detail || student);
                }
            } catch (error) {
                console.error("Erreur chargement apprenant :", error);

                if (!cancelled) {
                    setStudentDetails(student);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadStudent();

        return () => {
            cancelled = true;
        };
    }, [show, student, projectId]);

    const displayValue = (value) => {
        return value !== null && value !== undefined && value !== "" ? value : "Non renseigné";
    };

    const formatDate = (date) => {
        if (!date) return "Non renseigné";

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime()) ? "Non renseigné" : parsedDate.toLocaleDateString("fr-FR");
    };

    const getFormations = () => {
        if (!studentDetails) return [];

        const trainings = Array.isArray(studentDetails.trainings) ? studentDetails.trainings : [];

        const promotions = Array.isArray(studentDetails.promotions) ? studentDetails.promotions : [];

        if (trainings.length > 0) {
            return trainings.map((training) => ({
                id: training.id,
                name: training.nom,
                promotions: promotions
                    .filter((promotion) => Number(promotion.training_id) === Number(training.id))
                    .map((promotion) => promotion.nom)
                    .filter(Boolean),
            }));
        }

        return promotions
            .filter((promotion) => promotion.training?.nom)
            .map((promotion) => ({
                id: promotion.training.id,
                name: promotion.training.nom,
                promotions: [promotion.nom].filter(Boolean),
            }));
    };

    const details = studentDetails;
    const formations = getFormations();

    return (
        <Modal
            show={show}
            onHide={() => setShow(false)}
            centered
            dialogClassName="asako__modal new-member__modal"
            size="lg"
        >
            <Modal.Header className="header">
                <Modal.Title>
                    <h4>Informations de l’apprenant</h4>
                </Modal.Title>
                <i className="bi bi-x-lg asako-btn-close" role="button" onClick={() => setShow(false)}></i>
            </Modal.Header>

            <Modal.Body className="form">
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center py-5">
                        <Spinner animation="border" style={{ color: "var(--primary-color)" }} />
                        <span className="ms-3">Chargement des informations...</span>
                    </div>
                ) : details ? (
                    <>
                        <Row>
                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-person-fill"></i>
                                    <span>Nom</span>
                                </Form.Label>
                                <div>{displayValue(details.last_name)}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-person-fill"></i>
                                    <span>Prénom</span>
                                </Form.Label>
                                <div>{displayValue(details.first_name)}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-phone-fill"></i>
                                    <span>Téléphone</span>
                                </Form.Label>
                                <div>{details.phone ? formatPhoneNumberMGA(details.phone) : "Non renseigné"}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-whatsapp"></i>
                                    <span>WhatsApp</span>
                                </Form.Label>
                                <div>{details.is_phone_whatsapp ? "Oui" : "Non"}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-envelope-fill"></i>
                                    <span>Email</span>
                                </Form.Label>
                                <div>{displayValue(details.email)}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-calendar-event"></i>
                                    <span>Date de naissance</span>
                                </Form.Label>
                                <div>{formatDate(details.birth_date)}</div>
                            </Col>
                        </Row>

                        <hr />

                        <h4 className="mb-1 d-flex align-items-center gap-2">Informations complémentaires</h4>

                        <Row>
                            <Col md={12} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-card-text"></i>
                                    <span>Remarque</span>
                                </Form.Label>
                                <div>{displayValue(details.remark)}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-facebook"></i>
                                    <span>Nom Facebook</span>
                                </Form.Label>
                                <div>{displayValue(details.facebook_name)}</div>
                            </Col>

                            <Col md={6} className="mb-3">
                                <Form.Label className="d-flex align-items-center gap-2 mb-1">
                                    <i className="bi bi-link-45deg"></i>
                                    <span>Lien Facebook</span>
                                </Form.Label>
                                <div>
                                    {details.facebook_link ? (
                                        <a href={details.facebook_link} target="_blank" rel="noopener noreferrer">
                                            Voir le profil
                                        </a>
                                    ) : (
                                        "Non renseigné"
                                    )}
                                </div>
                            </Col>
                        </Row>

                        <hr />

                        <h4 className="mb-3 d-flex align-items-center gap-2 fw-bolder">Formations et promotions</h4>

                        {formations.length > 0 ? (
                            <Table bordered hover responsive>
                                <thead>
                                    <tr>
                                        <th className="fw-bolder">Formation</th>
                                        <th className="fw-bolder">Promotion(s)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formations.map((formation, index) => (
                                        <tr key={formation.id || index}>
                                            <td>{formation.name}</td>
                                            <td>
                                                {formation.promotions.length > 0
                                                    ? formation.promotions.join(", ")
                                                    : "Non renseigné"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        ) : (
                            <p className="text-muted">Aucune formation renseignée.</p>
                        )}
                    </>
                ) : (
                    <p className="text-muted text-center">Aucune information disponible.</p>
                )}
            </Modal.Body>
        </Modal>
    );
};

export default InfoStudentModal;
