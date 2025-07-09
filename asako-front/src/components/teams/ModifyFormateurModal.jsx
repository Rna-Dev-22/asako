import React, { useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { formatMemberForm } from "utils/FormFormatter";
import { useParams } from "react-router-dom";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormSelect from "components/FormSelect.jsx";

const ModifyFormateurModal = ({ member, loadData, optionData }) => {
    const { projectId } = useParams();
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        roles: null,
        phone: "",
        mail: "",
        facebook_username: "",
        facebook_link: "",
        profil_id: "",
    });

    const [selectedOptions, setSelectedOptions] = useState({
        roles: [],
    });

    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleShow = () => {
        setShow(true);
        setFormData({
            first_name: member.first_name,
            last_name: member.last_name,
            roles: member.roles.map((role) => role.id),
            phone: member.contact.phone,
            mail: member.mail,
            facebook_username: member.contact.facebook_username,
            facebook_link: member.contact.facebook_link,
            profil_id: member.profil_id,
        });
        setSelectedOptions({
            roles: member.roles.map((role) => ({ value: role.id, label: role.name })),
        });
    };

    const handleClose = () => setShow(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        try {
            const formattedData = formatMemberForm(formData);
            teamService
                .updateMember(formattedData, member.id, projectId)
                .then(() => {
                    handleClose();
                    loadData();
                })
                .catch((error) => {
                    console.error("Submission error:", error);
                    setErrors(error.response.data.errors || { general: "Une erreur est survenue." });
                })
                .finally(() => {
                    setLoadSubmit(false);
                });
        } catch (error) {
            console.error("Formatting error:", error);
            setErrors({ general: "Une erreur est survenue lors du formatage." });
            setLoadSubmit(false);
        }
    };

    const showError = (field) => {
        return errors[field] && errors[field].length > 0 ? errors[field][0] : null;
    };

    return (
        <>
            <button
                className="asako-btn-icon asako-btn-primary"
                onClick={handleShow}
            >
                <i className="bi bi-pencil-fill"></i>
            </button>

            <Modal
                show={show}
                centered
                dialogClassName="asako__modal new-member__modal"
                size="xl"
            >
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Modifier un formateur</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="form">
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="first_name"
                                    label="Prénom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Prénom"
                                    value={formData.first_name}
                                    handleChange={handleInputChange}
                                    error={showError("first_name")}
                                    autoFocus={true}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="last_name"
                                    label="Nom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom"
                                    value={formData.last_name}
                                    handleChange={handleInputChange}
                                    error={showError("last_name")}
                                />
                            </Col>

                            <Col md={10} className="mb-3">
                                <FormMultiSelect
                                    name="roles"
                                    label="Poste"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Poste"
                                    value={selectedOptions.roles}
                                    options={optionData.roles}
                                    error={showError("roles")}
                                    isDisabled={true} // react-select convention
                                />
                            </Col>

                            <Col md={2} className="mb-3">
                                <FormSelect
                                    name="profil_id"
                                    label="Profil"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Profil"
                                    error={showError("profil_id")}
                                    options={optionData.profils}
                                    value={formData.profil_id}
                                    disabled={true} // Bootstrap select convention
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="phone"
                                    label="Téléphone"
                                    classIcon="bi bi-phone-fill"
                                    placeholder="Téléphone"
                                    value={formData.phone}
                                    handleChange={handleInputChange}
                                    error={showError("contact.phone")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="mail"
                                    label="Adresse électronique"
                                    classIcon="bi bi-envelope-fill"
                                    placeholder="Adresse électronique"
                                    value={formData.mail}
                                    handleChange={handleInputChange}
                                    error={showError("contact.mail")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_username"
                                    label="Nom d'utilisateur Facebook"
                                    classIcon="bi bi-facebook"
                                    placeholder="Nom d'utilisateur Facebook"
                                    value={formData.facebook_username}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_username")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_link"
                                    label="Lien du compte Facebook"
                                    classIcon="bi bi-hash"
                                    placeholder="Lien du compte Facebook"
                                    value={formData.facebook_link}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_link")}
                                />
                            </Col>
                        </Row>

                        <button
                            className="asako-btn asako-btn-primary w-50"
                            disabled={loadSubmit}
                        >
                            Enregistrer {loadSubmit && <Spinner size="sm" />}
                        </button>
                        {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default ModifyFormateurModal;