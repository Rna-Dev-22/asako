import "../../assets/css/teams/NewMemberModal.scss";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import React, { useEffect, useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import FormSelect from "components/FormSelect.jsx";
import notifyService from "services/notifyService";
import projectService from "services/projectService"; // ← AJOUT
import { useHistory } from "react-router-dom";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const initialFormData = {
    first_name: "",
    last_name: "",
    name: "",
    roles: [],
    phone: "",
    is_phone_whatsapp: false,
    mail: "",
    facebook_link: "",
    facebook_username: "",
    profil_id: "",
    salaire: "",
    sendEmail: false,
};

const NewMemberModal = ({ projectId, loadData, optionData, onLoad, isTrainersRoute }) => {
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const ROLE_PERSONNEL_ADMIN = "3";

    // Type de rémunération du projet (1=fixed, 2=variable)
    const [remType, setRemType] = useState(null);

    const [formData, setFormData] = useState(initialFormData);
    const [selectedOptions, setSelectedOptions] = useState({ roles: [], profil_id: "" });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const formateurRoleId = optionData.roles.find((role) => role.label === "Formateur")?.value || "";
        setFormData((prev) => ({
            ...initialFormData,
            roles: isTrainersRoute ? [formateurRoleId] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : "",
        }));
        setSelectedOptions({
            roles: isTrainersRoute ? [{ value: formateurRoleId, label: "Formateur" }] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : "",
        });
    }, [optionData, isTrainersRoute]);

    const fetchRemType = async () => {
        try {
            const res = await projectService.getProjectById(projectId);
            const p = res?.data ?? res;
            setRemType(Number(p?.remuneration_type_id) || null);
        } catch {
            setRemType(null);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleRolesChange = (selected) => {
        if (!isTrainersRoute) {
            const roles = selected.map((option) => option.value);
            setFormData((prev) => ({ ...prev, roles }));
            setSelectedOptions((prev) => ({ ...prev, roles: selected }));
        }
    };

    const handleProfilChange = (e) => {
        const { value } = e.target;
        if (!isTrainersRoute) {
            setFormData((prev) => ({ ...prev, profil_id: value }));
            setSelectedOptions((prev) => ({ ...prev, profil_id: value }));
        }
    };

    const handleShow = async () => {
        setShow(true);
        onLoad(true);
        await fetchRemType(); // ← récupérer le type à l’ouverture
        const formateurRoleId = optionData.roles.find((role) => role.label === "Formateur")?.value || "";
        setFormData({
            ...initialFormData,
            roles: isTrainersRoute ? [formateurRoleId] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : "",
        });
        setSelectedOptions({
            roles: isTrainersRoute ? [{ value: formateurRoleId, label: "Formateur" }] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : "",
        });
        onLoad(false);
    };

    const handleClose = () => {
        setShow(false);
        onLoad(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        onLoad(true);
        setLoadSubmit(true);
        setErrors({});

        if (!formData.mail || !formData.mail.trim()) {
            setErrors({ mail: ["Email requis"] });
            onLoad(false);
            setLoadSubmit(false);
            return;
        }

        const payload = {
            ...formData,
            contact: {
                phone: formData.phone,
                facebook_link: formData.facebook_link,
                facebook_username: formData.facebook_username,
            },
        };
        delete payload.phone;
        delete payload.facebook_link;
        delete payload.facebook_username;

        // Si projet en rémunération VARIABLE, ne pas envoyer salaire
        if (remType !== 1) {
            delete payload.salaire;
        }

        try {
            const existingMembers = await teamService.getMembersByProjectId(projectId);

            const profileId = isTrainersRoute ? ROLE_PERSONNEL_ADMIN : formData.profil_id;
            const userId = generateUserIdFromForm(formData);
            const userExists = existingMembers.some(
                (member) =>
                    member.user_id === userId &&
                    member.project_id === parseInt(projectId) &&
                    member.profil_id === parseInt(profileId) &&
                    !member.deleted_at,
            );

            if (userExists) {
                setErrors({ general: "Cet utilisateur est déjà associé à ce projet avec ce profil." });
                onLoad(false);
                setLoadSubmit(false);
                return;
            }

            const response = await teamService.addNewMemberToProject(payload, projectId);

            if (response.status === 409) {
                const errorData = response.data;
                const userExistMessage = errorData?.errors?.general || "L'utilisateur est déjà inscrit.";

                setErrors({
                    "contact.mail": [userExistMessage],
                });

                onLoad(false);
                setLoadSubmit(false);
                return;
            }

            notifyService.success(
                <div>
                    <strong>
                        {formData.first_name} {formData.last_name}
                    </strong>{" "}
                    a été ajouté(e) au projet avec succès.
                </div>,
            );

            loadData();
            handleClose();
        } catch (error) {
            const backendErrors = error.response?.data?.errors;
            const generalMessage = error.response?.data?.[0] || "Une erreur est survenue.";

            setErrors(backendErrors || { general: generalMessage });

            if (backendErrors?.general || !backendErrors) {
                notifyService.error("Erreur du serveur: " + (backendErrors?.general || generalMessage));
            }
        } finally {
            onLoad(false);
            setLoadSubmit(false);
        }
    };

    const generateUserIdFromForm = (formData) => {
        return formData.mail ? hashEmail(formData.mail) : Math.floor(Math.random() * 1000);
    };
    const hashEmail = (email) => email.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 1000;

    const showError = (field) => errors[field]?.[0] || errors[field] || (errors.general ? errors.general : null);

    const isFixe = remType === 1;

    const history = useHistory();

    const redirectToCashParameters = () => {
        history.push(`/projects/${projectId}/teams/tasks`);
    };

    return (
        <>
            <div className="d-flex buttons-space">
                <button className="asako-btn-primary-reverse" onClick={redirectToCashParameters}>
                    Voir les tâches
                </button>
                <button className="asako-btn asako-btn-primary" onClick={handleShow}>
                    {isTrainersRoute ? "Ajouter un nouveau formateur" : "Ajouter un nouveau membre"}
                </button>
            </div>
            <Modal show={show} centered dialogClassName="asako__modal new-member__modal" size="xl">
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>{isTrainersRoute ? "Ajouter un nouveau formateur" : "Ajouter un nouveau membre"}</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>

                <Modal.Body className="form">
                    <Form onSubmit={handleSubmit}>
                        {/* Ligne 1 : Prénom / Nom */}
                        <Row className="gy-4">
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="first_name"
                                    label="Prénom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Prénom"
                                    value={formData.first_name}
                                    handleChange={handleInputChange}
                                    error={showError("first_name")}
                                    autoFocus
                                    required
                                />
                            </Col>
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="last_name"
                                    label="Nom"
                                    classIcon="bi bi-person-fill"
                                    placeholder="Nom"
                                    value={formData.last_name}
                                    handleChange={handleInputChange}
                                    error={showError("last_name")}
                                    required
                                />
                            </Col>
                        </Row>

                        {/* Ligne 2 : Poste / Profil / (Salaire si FIXE) */}
                        <Row className="gy-4 mt-3">
                            <Col md={6} className="mb-0">
                                <FormMultiSelect
                                    name="roles"
                                    label="Poste"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Poste"
                                    value={selectedOptions.roles}
                                    options={optionData.roles}
                                    handleChange={isTrainersRoute ? () => {} : handleRolesChange}
                                    error={showError("roles")}
                                    isDisabled={isTrainersRoute}
                                    classNamePrefix="rs"
                                    required
                                />
                            </Col>

                            <Col md={isFixe ? 3 : 6} className="mb-0">
                                <FormSelect
                                    name="profil_id"
                                    label="Profil"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Profil"
                                    error={showError("profil_id")}
                                    options={optionData.profils}
                                    handleChange={isTrainersRoute ? () => {} : handleProfilChange}
                                    value={formData.profil_id}
                                    disabled={isTrainersRoute}
                                    required
                                />
                            </Col>

                            {isFixe && (
                                <Col md={3} className="mb-0">
                                    <FormText
                                        name="salaire"
                                        label="Salaire"
                                        classIcon="bi bi-currency-dollar"
                                        placeholder="Salaire"
                                        value={formData.salaire || ""}
                                        handleChange={handleInputChange}
                                        error={showError("salaire")}
                                        required
                                    />
                                </Col>
                            )}
                        </Row>

                        {/* Ligne 3 : Téléphone / Email */}
                        <Row className="gy-4  mt-3">
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="phone"
                                    label="Téléphone"
                                    classIcon="bi bi-phone-fill"
                                    placeholder="03X XX XXX XX"
                                    value={formatPhoneNumberMGA(formData.phone)}
                                    handleChange={handleInputChange}
                                    error={showError("contact.phone")}
                                    required
                                />
                                <Form.Check
                                    className="mt-2"
                                    type="checkbox"
                                    name="is_phone_whatsapp"
                                    id="is_phone_whatsapp"
                                    label={
                                        <>
                                            WhatsApp
                                            <i className="m-1 bi bi-whatsapp text-success me-1" />
                                        </>
                                    }
                                    checked={formData.is_phone_whatsapp}
                                    onChange={handleInputChange}
                                />
                            </Col>
                            <Col md={6} className="mb-0">
                                <FormText
                                    name="mail"
                                    label="Adresse électronique"
                                    classIcon="bi bi-envelope-fill"
                                    placeholder="Adresse électronique"
                                    value={formData.mail}
                                    handleChange={handleInputChange}
                                    error={showError("contact.mail")}
                                    required
                                />
                            </Col>
                        </Row>

                        {/* Ligne 4 : Facebook username / link */}
                        <Row className="gy-4 mt-3">
                            <Col md={6} className="mb-0">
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
                            <Col md={6} className="mb-0">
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

                        {/* Ligne 5 : Envoi email */}
                        <Form.Group controlId="sendEmail" className="mt-3">
                            <Form.Check
                                type="switch"
                                id="sendEmail"
                                label="Informer l’utilisateur par email qu’il a été inscrit dans le projet"
                                checked={formData.sendEmail || false}
                                onChange={(e) => setFormData({ ...formData, sendEmail: e.target.checked })}
                            />
                        </Form.Group>
                        <div className="d-flex justify-content-center mt-4">
                            <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>
                                Enregistrer {loadSubmit && <Spinner size="sm" />}
                            </button>
                        </div>

                        {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default NewMemberModal;
