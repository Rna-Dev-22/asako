import React, { useEffect, useState, useMemo, useRef } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import FormText from "components/FormText.jsx";
import clientsService from "services/clientsService";
import { useParams } from "react-router-dom";
import notifyService from "services/notifyService";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const ModifyClientModal = ({ client, loadData }) => {
    const { projectId } = useParams();
    const isMounted = useRef(true);
    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

    // State UI
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const [errors, setErrors] = useState({});

    // FormData
    const [formData, setFormData] = useState({
        nom: "",
        prenom: "",
        email: "",
        telephone: "",
        adresse: "",
    });

    // Pré-remplissage initial lors de l’ouverture
    const handleShow = () => {
        setShow(true);
        setErrors({});
        setFormData({
            nom: client?.nom ?? "",
            prenom: client?.prenom ?? "",
            email: client?.email ?? "",
            telephone: client?.telephone ?? "",
            adresse: client?.adresse ?? "",
        });
    };

    const handleClose = () => setShow(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const showError = (field) => (errors[field] && errors[field].length > 0 ? errors[field][0] : null);

    const isClientModified = useMemo(() => {
        if (!client) return false;
        return (
            formData.nom !== (client.nom ?? "") ||
            formData.email !== (client.email ?? "") ||
            formData.prenom !== (client.prenom ?? "") ||
            formData.telephone !== (client.telephone ?? "") ||
            formData.adresse !== (client.adresse ?? "")
        );
    }, [formData, client]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        setErrors({});

        try {
            if (client.email !== formData.email) {
                const cheCkmailclient = await clientsService.checkMail({
                    email: formData.email,
                });
                if (cheCkmailclient.data.exists) {
                    notifyService.error("Cet mail est deja utilisé par un autre utilisateur");
                    return;
                }
            }

            let UserId = null;
            if (client.email) {
                const UserForClient = await clientsService.checkMailUserExist(client.email);
                if (UserForClient.data.exists) {
                    if (formData.email) {
                        const UserForMofid = await clientsService.checkMailUserExist(formData.email);
                        if (UserForMofid.data.exists && UserForMofid.data.user.mail !== formData.email) {
                            notifyService.error("Cet mail est deja utilisé par un autre utilisateur");
                            return;
                        }
                    }
                    UserId = UserForClient.data.user.id;
                    await clientsService.updateUserCustomerById(UserId, {
                        first_name: formData.prenom,
                        last_name: formData.nom,
                        mail: formData.email,
                        contact: formData.telephone,
                        adresse: formData.adresse,
                    });
                }
            }

            await clientsService.updateClient(formData, client.id, projectId);
            if (isMounted.current) {
                notifyService.success(
                    <div>
                        <strong>{formData.nom}</strong> a été modifié avec succès.
                    </div>,
                );
                if (isMounted.current) handleClose();
                if (typeof loadData === "function") loadData();
            }
        } catch (error) {
            if (isMounted.current) {
                setErrors(error?.response?.data?.errors || {});
                notifyService.error(error);
            }
        } finally {
            if (isMounted.current) setLoadSubmit(false);
        }
    };

    return (
        <>
            <button className="asako-btn-icon asako-btn-primary" onClick={handleShow}>
                <i className="bi bi-pencil-fill"></i>
            </button>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal modify-client__modal">
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Modifier un client</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>

                <Modal.Body className="form">
                    <Form id="modify-client-form" onSubmit={handleSubmit}>
                        {/* Ligne 1 : Nom */}
                        <Row className="gy-4">
                            <Col md={6}>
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
                            <Col md={6}>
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
                            <Col md={6}>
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
                            <Col md={12}>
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
                    </Form>
                </Modal.Body>

                <Modal.Footer>
                    <div className="w-100 d-flex justify-content-center">
                        <button
                            type="submit"
                            form="modify-client-form"
                            className="btn btn-primary w-50 d-flex justify-content-center align-items-center"
                            disabled={loadSubmit || !isClientModified}
                        >
                            Enregistrer {loadSubmit && <Spinner size="sm" className="ms-2" />}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ModifyClientModal;
