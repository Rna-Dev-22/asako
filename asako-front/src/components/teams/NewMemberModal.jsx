import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import React, { useEffect, useState } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { formatMemberForm } from "utils/FormFormatter";
import FormSelect from "components/FormSelect.jsx";

const NewMemberModal = ({ projectId, loadData, optionData, onLoad, isTrainersRoute }) => {
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const ROLE_PERSONNEL_ADMIN = "3";

    // Les informations controllées du formulaire
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        name: "",
        roles: [],
        phone: "",
        mail: "",
        facebook_link: "",
        facebook_username: "",
        profil_id: ""
    });

    // Les options selectionnés dans les multi-selects
    const [selectedOptions, setSelectedOptions] = useState({
        roles: [],
        profil_id: ""
    });

    // Les erreurs de validation du formulaire
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const formateurRoleId = optionData.roles.find(role => role.label === "Formateur")?.value || "";
        setFormData({
            first_name: "",
            last_name: "",
            name: "",
            roles: isTrainersRoute ? [formateurRoleId] : [],
            phone: "",
            mail: "",
            facebook_link: "",
            facebook_username: "",
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : ""
        });
        setSelectedOptions({
            roles: isTrainersRoute ? [{ value: formateurRoleId, label: "Formateur" }] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : ""
        });
    }, [optionData, isTrainersRoute]);

    // Changer la valeur d'une input
    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    const handleRolesChange = (selected) => {
        if (!isTrainersRoute) {
            const roles = selected.map(option => option.value);
            setFormData({
                ...formData,
                roles: roles
            });
            setSelectedOptions({
                ...selectedOptions,
                roles: selected
            });
        }
    };

    const handleProfilChange = (e) => {
        const { value } = e.target;
        if (!isTrainersRoute) {
            setFormData({
                ...formData,
                profil_id: value
            });
            setSelectedOptions({
                ...selectedOptions,
                profil_id: value
            });
        }
    }

    // Montrer le modal
    const handleShow = () => {
        setShow(true);
        const formateurRoleId = optionData.roles.find(role => role.label === "Formateur")?.value || "";
        setFormData({
            ...formData,
            first_name: "",
            last_name: "",
            roles: isTrainersRoute ? [formateurRoleId] : [],
            phone: "",
            mail: "",
            facebook_link: "",
            facebook_username: "",
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : ""
        });
        setSelectedOptions({
            roles: isTrainersRoute ? [{ value: formateurRoleId, label: "Formateur" }] : [],
            profil_id: isTrainersRoute ? ROLE_PERSONNEL_ADMIN : ""
        });
    }

    // Fermer le modal
    const handleClose = () => setShow(false);


    // Submitter le formulaire
    const handleSubmit = async (e) => {
        e.preventDefault();
        onLoad(true);
        setLoadSubmit(true);

        if (!formData.mail || !formData.mail.trim()) {
            setErrors({ mail: ["Email requis"] });
            onLoad(false);
            setLoadSubmit(false);
            return;
        }

        const userId = generateUserIdFromForm(formData);
        try {
            const existingMembers = await teamService.getMemberByProjectId(projectId);
            const profileId = isTrainersRoute ? ROLE_PERSONNEL_ADMIN : formData.profil_id;
            const userExists = existingMembers.some(member =>
                member.user_id === userId &&
                member.project_id === parseInt(projectId) &&
                member.profil_id === parseInt(profileId) &&
                !member.deleted_at
            );

            if (userExists) {
                setErrors({ general: "Cet utilisateur est déjà associé à ce projet avec ce profil." });
                onLoad(false);
                setLoadSubmit(false);
                return;
            }
            const result = await teamService.addNewMemberToProject(formatMemberForm(formData), projectId);
            loadData();
            handleClose();
        } catch (error) {
            setErrors(error.response?.data?.errors || { general: "Une erreur est survenue." });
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
        if (errors[field] && errors[field].length > 0) {
            return errors[field][0];
        }
        return errors[field] || (errors.general ? errors.general : null);
    };
    

    return (
        <>
            <button 
                className="asako-btn asako-btn-primary"
                onClick={handleShow}
            >
                {isTrainersRoute ? "Ajouter un nouveau formateur" : "Ajouter un nouveau membre"}
            </button>
        
            <Modal show={show} centered dialogClassName="asako__modal new-member__modal" size={"xl"}>
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>{isTrainersRoute ? "Ajouter un nouveau formateur" : "Ajouter un nouveau membre"}</h4>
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
                                    autoFocus={true}
                                    required
                                />
                            </Col>

                            {isTrainersRoute ? (
                                <Col md={10} className="mb-3">
                                    <FormText
                                        name={"roles"}
                                        label={"Poste"}
                                        classIcon={"bi bi-person-badge"}
                                        placeholder={""}
                                        value={"Formateur"}
                                        handleChange={() => {}}
                                        disabled={true}
                                        required
                                    />
                                </Col>
                            ) : (
                                <Col md={10} className="mb-3">
                                    <FormMultiSelect
                                        name={"roles"}
                                        label={"Poste"}
                                        classIcon={"bi bi-person-badge"}
                                        placeholder={"Poste"}
                                        value={selectedOptions.roles}
                                        options={optionData.roles}
                                        handleChange={handleRolesChange}
                                        error={showError("roles")}
                                        required
                                    />
                                </Col>
                            )}

                            <Col md={2} className="mb-3">
                                <FormSelect
                                    name={"profil_id"}
                                    label={"Profil"}
                                    classIcon={"bi bi-person-badge"}
                                    placeholder={"Profil"}
                                    error={showError("profil_id")}
                                    options={optionData.profils}
                                    handleChange={handleProfilChange}
                                    value={formData.profil_id}
                                    disabled={isTrainersRoute}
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
                        <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>Enregistrer {loadSubmit && <Spinner size="sm"/>}</button>
                        {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    )
}
export default NewMemberModal;