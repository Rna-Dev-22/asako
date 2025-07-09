import React, { useState, useEffect } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { formatMemberForm } from "utils/FormFormatter";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormSelect from "components/FormSelect.jsx";

const NewFormateurModal = ({ projectId, loadData, optionData, onLoad }) => {
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const ROLE_PERSONNEL_ADMIN = "3";

    // Les informations controllées du formulaire
    const formateurRole = optionData.roles.find(role => role.label === "formateur");
    const formateurRoleId = formateurRole?.value || null;

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        roles: formateurRoleId ? [formateurRoleId] : [],
        phone: "",
        mail: "",
        facebook_username: "",
        facebook_link: "",
        profil_id: ROLE_PERSONNEL_ADMIN,
    });

    // Les options sélectionnées dans les multi-selects
    const [selectedOptions, setSelectedOptions] = useState({
        roles: formateurRoleId ? [{ value: formateurRoleId, label: "Formateur" }] : [],
    });

    // Les erreurs de validation du formulaire
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (formateurRoleId) {
            setFormData(prev => ({
                ...prev,
                roles: [formateurRoleId],
            }));
            setSelectedOptions({
                roles: [{ value: formateurRoleId, label: "Formateur" }],
            });
        }
    }, [formateurRoleId]);

    // Changer la valeur d'une input
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    // Mettre à jour les options sélectionnées dans le multi-select
    const handleMultiSelectChange = (name, selected) => {
        setSelectedOptions({ ...selectedOptions, [name]: selected });
        setFormData({ ...formData, roles: selected.map(option => option.value) });
    };

    // Montrer le modal
    const handleShow = () => {
        setShow(true);
        onLoad(true);
        setFormData({
            first_name: "",
            last_name: "",
            roles: formateurRoleId ? [formateurRoleId] : [],
            phone: "",
            mail: "",
            facebook_username: "",
            facebook_link: "",
            profil_id: ROLE_PERSONNEL_ADMIN,
        });
        setSelectedOptions({
            roles: formateurRoleId ? [{ value: formateurRoleId, label: "Formateur" }] : [],
        });
    };

    // Fermer le modal
    const handleClose = () => {
        setShow(false);
        onLoad(false);
    };

    // Submitter le formulaire
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        onLoad(true);

        if (!formData.mail || !formData.mail.trim()) {
            setErrors({ mail: ["Email requis"] });
            onLoad(false);
            setLoadSubmit(false);
            return;
        }

        if (!formateurRoleId) {
            setErrors({ general: "Le rôle 'formateur' n'est pas disponible dans les options." });
            onLoad(false);
            setLoadSubmit(false);
            return;
        }

        const userId = generateUserIdFromForm(formData);
        try {
            const existingMembers = await teamService.getMemberByProjectId(projectId);
            const userExists = existingMembers.some(member =>
                member.user_id === userId &&
                member.project_id === parseInt(projectId) &&
                member.profil_id === parseInt(ROLE_PERSONNEL_ADMIN) &&
                !member.deleted_at
            );

            if (userExists) {
                setErrors({ general: "Cet utilisateur est déjà associé à ce projet avec ce profil." });
                onLoad(false);
                setLoadSubmit(false);
                return;
            }

            const formattedData = formatMemberForm(formData);
            console.log("Formatted data sent to API:", formattedData); // Débogage
            if (!formattedData.roles || formattedData.roles.length === 0 || formattedData.roles[0] === '') {
                throw new Error("Le rôle 'formateur' est manquant ou invalide.");
            }
            const result = await teamService.addNewMemberToProject(formattedData, projectId);
            console.log("API response:", result); // Débogage
            loadData();
            handleClose();
        } catch (error) {
            console.error("Error adding formateur:", error.response?.data || error.message);
            setErrors(error.response?.data?.errors || { general: error.message || "Une erreur est survenue." });
        } finally {
            onLoad(false);
            setLoadSubmit(false);
        }
    };

    // Fonction placeholder pour générer un user_id (à adapter)
    const generateUserIdFromForm = (formData) => {
        return formData.mail ? hashEmail(formData.mail) : Math.floor(Math.random() * 1000); // Exemple fictif
    };

    const hashEmail = (email) => {
        return email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 1000;
    };

    // Affiche l'erreur du field désigné
    const showError = (field) => {
        return errors[field] && errors[field].length > 0 ? errors[field][0] : null;
    };

    return (
        <>
            <button
                className="asako-btn asako-btn-primary"
                onClick={handleShow}
                disabled={!formateurRoleId}
            >
                Ajouter un nouveau formateur
            </button>

            <Modal
                show={show}
                centered
                dialogClassName="asako__modal new-member__modal"
                size="xl"
            >
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Ajouter un nouveau formateur</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="form">
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"first_name"}
                                    label={"Prénom"}
                                    classIcon={"bi bi-person-fill"}
                                    placeholder={"Prénom"}
                                    value={formData.first_name}
                                    handleChange={handleInputChange}
                                    error={showError("first_name")}
                                    autoFocus={true}
                                    required
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"last_name"}
                                    label={"Nom"}
                                    classIcon={"bi bi-person-fill"}
                                    placeholder={"Nom"}
                                    value={formData.last_name}
                                    handleChange={handleInputChange}
                                    error={showError("last_name")}
                                    required
                                />
                            </Col>

                            <Col md={10} className="mb-3">
                                <FormMultiSelect
                                    name={"roles"}
                                    label={"Poste"}
                                    classIcon={"bi bi-person-badge"}
                                    placeholder={"Poste"}
                                    value={selectedOptions.roles}
                                    options={optionData.roles}
                                    onChange={(selected) => handleMultiSelectChange("roles", selected)}
                                    error={showError("roles")}
                                    isDisabled={true}
                                    required
                                />
                            </Col>

                            <Col md={2} className="mb-3">
                                <FormSelect
                                    name={"profil_id"}
                                    label={"Profil"}
                                    classIcon={"bi bi-person-badge"}
                                    placeholder={"Profil"}
                                    error={showError("profil_id")}
                                    options={optionData.profils}
                                    value={formData.profil_id}
                                    disabled={true}
                                    required
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"phone"}
                                    label={"Téléphone"}
                                    classIcon={"bi bi-phone-fill"}
                                    placeholder={"Téléphone"}
                                    value={formData.phone}
                                    handleChange={handleInputChange}
                                    error={showError("contact.phone")}
                                    required
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"mail"}
                                    label={"Addresse éléctronique"}
                                    classIcon={"bi bi-envelope-fill"}
                                    placeholder={"Addresse éléctronique"}
                                    value={formData.mail}
                                    handleChange={handleInputChange}
                                    error={showError("contact.mail")}
                                    required
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"facebook_username"}
                                    label={"Nom d'utilisateur facebook"}
                                    classIcon={"bi bi-facebook"}
                                    placeholder={"Nom d'utilisateur facebook"}
                                    value={formData.facebook_username}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_username")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                    name={"facebook_link"}
                                    label={"Lien du compte facebook"}
                                    classIcon={"bi bi-hash"}
                                    placeholder={"Lien du compte facebook"}
                                    value={formData.facebook_link}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_link")}
                                />
                            </Col>
                        </Row>

                        <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>Enregistrer {loadSubmit && <Spinner size="sm" />}</button>
                        {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default NewFormateurModal;