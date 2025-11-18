import React, { useState, useEffect } from "react";
import { Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { formatMemberForm } from "utils/FormFormatter";
import FormText from "components/FormText.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormSelect from "components/FormSelect.jsx";
import { toast } from "react-toastify";
import { formatPhoneNumberMGA } from "utils/phoneNumberFormatter";

const NewFormateurModal = ({ projectId, loadData, optionData, onLoad }) => {
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadSubmit, setLoadSubmit] = useState(false);
    const ROLE_PERSONNEL_ADMIN = "3";

    // Les informations controllées du formulaire
    const formateurRole = optionData.roles.find(
        (r) => r.label?.toLowerCase() === "formateur"
    );
    const formateurRoleId = formateurRole?.value ?? null;

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        roles: formateurRoleId ? [formateurRoleId] : [],
        phone: "",
        mail: "",
        facebook_username: "",
        facebook_link: "",
        profil_id: ROLE_PERSONNEL_ADMIN,
        training_ids: [],
    });

    const [selectedOptions, setSelectedOptions] = useState({
        roles: formateurRoleId ? [{ value: formateurRoleId, label: "Formateur" }] : [],
    });

    const [trainingOptions, setTrainingOptions] = useState([]);
    const [selectedTrainings, setSelectedTrainings] = useState([]);
    const [trainingsLoading, setTrainingsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (formateurRoleId) {
            setFormData((prev) => ({ ...prev, roles: [formateurRoleId] }));
            setSelectedOptions({
                roles: [{ value: formateurRoleId, label: "Formateur" }],
            });
        }
    }, [formateurRoleId]);

    useEffect(() => {
        if (!show) return;
        async function fetchTrainingOptions() {
            setTrainingsLoading(true);
            try {
                const res = await teamService.getTrainingOptions(1000, projectId);
                const items = Array.isArray(res?.data) ? res.data : [];
                setTrainingOptions(items.map((t) => ({ value: t.id, label: t.nom })));
            } catch {
                setTrainingOptions([]);
            } finally {
                setTrainingsLoading(false);
            }
        }
        fetchTrainingOptions();
    }, [show, projectId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((f) => ({ ...f, [name]: value }));
    };

    const handleMultiSelectChange = (name, selected) => {
        setSelectedOptions((s) => ({ ...s, [name]: selected }));
        setFormData((f) => ({ ...f, roles: (selected || []).map((o) => o.value) }));
    };

    const handleTrainingsChange = (selected) => {
        const arr = selected || [];
        setSelectedTrainings(arr);
        setFormData((f) => ({ ...f, training_ids: arr.map((o) => o.value) }));
        setErrors((prev) => ({ ...prev, training_ids: undefined }));
    };

    const handleShow = () => {
        setShow(true);
        onLoad && onLoad(true);
        setFormData({
            first_name: "",
            last_name: "",
            roles: formateurRoleId ? [formateurRoleId] : [],
            phone: "",
            mail: "",
            facebook_username: "",
            facebook_link: "",
            profil_id: ROLE_PERSONNEL_ADMIN,
            training_ids: [],
        });
        setSelectedOptions({
            roles: formateurRoleId ? [{ value: formateurRoleId, label: "Formateur" }] : [],
        });
        setSelectedTrainings([]);
        setErrors({});
        onLoad && onLoad(false);
    };

    const handleClose = () => {
        setShow(false);
        onLoad && onLoad(false);
    };

    const resolveCreatedUserId = async (createResult, mail, projectId) => {
        const pickNum = (v) =>
            v !== undefined && v !== null && !Number.isNaN(Number(v)) ? Number(v) : null;

        let userId =
            pickNum(createResult?.user_id) ??
            pickNum(createResult?.id) ??
            pickNum(createResult?.data?.user_id) ??
            pickNum(createResult?.data?.id) ??
            null;

        if (!userId) {
            try {
                const members = await teamService.getMembersByProjectId(projectId);
                const list = Array.isArray(members) ? members : members?.data || [];
                const found = list.find((m) => (m.mail || m.email) === mail);
                userId = pickNum(found?.user_id ?? found?.id);
            } catch {
                // ignore
            }
        }
        return userId ?? null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoadSubmit(true);
        onLoad && onLoad(true);
        setErrors({});

        if (!formData.mail || !formData.mail.trim()) {
            setErrors({ mail: ["Email requis"] });
            onLoad && onLoad(false);
            setLoadSubmit(false);
            toast.error("Email requis");
            return;
        }
        if (!formateurRoleId) {
            setErrors({
                general: "Le rôle 'formateur' n'est pas disponible dans les options.",
            });
            onLoad && onLoad(false);
            setLoadSubmit(false);
            toast.error("Le rôle formateur est manquant");
            return;
        }

        try {
            const formattedData = formatMemberForm(formData);
            if (!formattedData.roles?.length || formattedData.roles[0] === "") {
                throw new Error("Le rôle 'formateur' est manquant ou invalide.");
            }

            const createRes = await teamService.addNewMemberToProject(
                formattedData,
                projectId
            );

            if (createRes.status === 409){
                const errorData = createRes.data;
                const userExistMessage = errorData?.errors?.general || "Cet email est déjà utilisé dans le projet."; 
                
                setErrors({  'contact.mail': [userExistMessage] });
                toast.error(userExistMessage);
                onLoad && onLoad(false);
                setLoadSubmit(false);
                return
            }

            const userId = await resolveCreatedUserId(
                createRes,
                formData.mail,
                projectId
            );

            const trainingIds = (formData.training_ids || [])
                .map((n) => Number(n))
                .filter(Boolean);

            if (userId && trainingIds.length) {
                await Promise.all(
                    trainingIds.map((tId) =>
                        teamService.bulkAttachTrainersToTraining(
                            Number(tId),
                            [Number(userId)],
                            Number(projectId)
                        )
                    )
                );
            }

            loadData && loadData();
            toast.success("Formateur ajouté avec succès");
            handleClose();
        } catch (error) {
            console.error(
                "Error adding formateur:",
                error?.response?.data || error?.message
            );
            const backendErrors = error?.response?.data?.errors;
            const generalMessage = error?.message || "Une erreur est survenue.";

            setErrors(
                backendErrors || {
                    general: generalMessage,
                }
            );
            toast.error("Erreur lors de l'ajout du formateur"); 
        } finally {
            onLoad && onLoad(false);
            setLoadSubmit(false);
        }
    };

    const showError = (field) =>
        errors[field] && errors[field].length > 0 ? errors[field][0] : null;

    return (
        <>
        
            <button
                className="asako-btn asako-btn-primary"
                onClick={handleShow}
            >
                Ajouter un nouveau formateur
            </button>

            <Modal
                show={show}
                centered
                dialogClassName="asako__modal new-member__modal"
                size="xl"
                onHide={handleClose}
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
                            <Col md={6} className="mb-3">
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

                            <Col md={10} className="mb-3">
                                <FormMultiSelect
                                    name="roles"
                                    label="Poste"
                                    classIcon="bi bi-person-badge"
                                    placeholder="Poste"
                                    value={selectedOptions.roles}
                                    options={optionData.roles}
                                    onChange={(selected) => handleMultiSelectChange("roles", selected)}
                                    error={showError("roles")}
                                    isDisabled
                                    required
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
                                    disabled
                                    required
                                />
                            </Col>

                            <Col md={12} className="mb-3">
                                <FormMultiSelect
                                    name="training_ids"
                                    label="Formations (multi-sélection)"
                                    classIcon="bi bi-collection"
                                    placeholder={
                                        trainingsLoading
                                            ? "Chargement des formations…"
                                            : "Sélectionner une ou plusieurs formations"
                                    }
                                    value={selectedTrainings}
                                    options={trainingOptions}
                                    handleChange={handleTrainingsChange}
                                    onChange={handleTrainingsChange}
                                    error={showError("training_ids")}
                                    isDisabled={trainingsLoading}
                                />
                                {trainingsLoading && <Spinner size="sm" className="ms-2" />}
                            </Col>

                            <Col md={6} className="mb-3">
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
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="mail"
                                    label="Addresse éléctronique"
                                    classIcon="bi bi-envelope-fill"
                                    placeholder="Addresse éléctronique"
                                    value={formData.mail}
                                    handleChange={handleInputChange}
                                    error={showError("contact.mail")}
                                    required
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_username"
                                    label="Nom d'utilisateur facebook"
                                    classIcon="bi bi-facebook"
                                    placeholder="Nom d'utilisateur facebook"
                                    value={formData.facebook_username}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_username")}
                                />
                            </Col>
                            <Col md={6} className="mb-3">
                                <FormText
                                    name="facebook_link"
                                    label="Lien du compte facebook"
                                    classIcon="bi bi-hash"
                                    placeholder="Lien du compte facebook"
                                    value={formData.facebook_link}
                                    handleChange={handleInputChange}
                                    error={showError("contact.facebook_link")}
                                />
                            </Col>
                        </Row>

                        <button className="asako-btn asako-btn-primary w-50" disabled={loadSubmit}>
                            Enregistrer {loadSubmit && <Spinner size="sm" />}
                        </button>
                        {errors.general && <p style={{ color: "red" }}>{errors.general}</p>}
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default NewFormateurModal;
