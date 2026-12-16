import React, { useState, useEffect, useCallback } from "react";
import { Card, Row, Col, Button, Form, Spinner } from "react-bootstrap";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import CataLogueService from "services/catalogueService";
import utilService from "services/utilService";
import "../../../assets/css/clients/clients-list.scss";
import "../../../assets/styles/components/_profilClient.scss";
import LaodingPersonnalInfo from "./LaodingPersonnalInfo";
import OtpValidationModal from "./OtpValidationModal";
import notifyService from "services/notifyService";

const ProfilInfos = ({ isLoadingProfil, setIsLoadingProfil }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [profilData, setProfilData] = useState(null);
    const [tempData, setTempData] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [loading, setLoading] = useState(false);
    const history = useHistory();
    const [errors, setErrors] = useState({});
    const [otpRequired, setOtpRequired] = useState(false);
    const [otpCode, setOtpCode] = useState("");
    const [otpError, setOtpError] = useState(null);
    const [resendTimer, setResendTimer] = useState(0);
    const [canResend, setCanResend] = useState(false);
    const [setSuccessMessage] = useState(null);

    const maxContact = 13;
    const minContact = 10;

    const fetchProfil = useCallback(async () => {
        setIsLoading(true);
        try {
            let response = await CataLogueService.profil(history.push);
            let user = response.data.user;
            if (typeof user.contact === "string") {
                try {
                    user.contact = JSON.parse(user.contact);
                } catch {
                    user.contact = user.contact.replace(/^"|"$/g, "");
                }
            }
            setProfilData(response.data.user);
            setTempData(response.data.user);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
        } finally {
            setIsLoading(false);
        }
    }, [history]);

    useEffect(() => {
        fetchProfil();
    }, [fetchProfil]);

    useEffect(() => {
        let timer;

        if (otpRequired && resendTimer > 0) {
            timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
        } else if (otpRequired && resendTimer === 0 && !canResend) {
            setCanResend(true);
        }
        return () => clearTimeout(timer);
    }, [otpRequired, resendTimer, canResend]);

    const handleEdit = () => setIsEditing(true);

    const handleCancel = () => {
        setTempData({ ...profilData });
        setIsEditing(false);
        setErrors({});
    };

    const validateFields = async () => {
        const newErrors = {};
        const contactStr = String(tempData.contact || "").trim();
        if (!tempData.last_name?.trim()) newErrors.last_name = "Le nom est obligatoire.";
        if (!tempData.first_name?.trim()) newErrors.first_name = "Le prénom est obligatoire.";
        if (!tempData.mail?.trim()) newErrors.mail = "L’adresse e-mail est obligatoire.";
        if (!utilService.validateEmail(tempData.mail)) {
            newErrors.mail = "L’adresse e-mail n’est pas valide.";
        }

        if (!contactStr) newErrors.contact = "Le contact est obligatoire.";
        if (!tempData.adresse?.trim()) newErrors.adresse = "L’adresse est obligatoire.";
        if (
            (contactStr.startsWith("+") && contactStr.length !== maxContact) ||
            (!contactStr.startsWith("+") && contactStr.length !== minContact)
        ) {
            newErrors.contact =
                "Veuillez introduire soit 03... (10 chiffres) soit +261... (13 caractères) pour votre contact.";
        }

        if (profilData.mail !== tempData.mail) {
            const cheCkmail = await CataLogueService.checkMailUserExist(tempData.mail);
            if (cheCkmail.data.exists) {
                newErrors.mail =
                    "Cette adresse e-mail est déjà utilisée par un autre utilisateur. Veuillez en saisir une autre.";
            }
        }

        return newErrors;
    };

    const handleSave = async () => {
        try {
            const validationErrors = await validateFields();
            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                return;
            }

            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                return;
            }
            await saveProfile();
        } catch (error) {
            console.error("erruer de handelSave:", error);
        }
    };

    const saveProfile = async () => {
        try {
            setLoading(true);
            setIsLoadingProfil(true);
            const response = await CataLogueService.updateProfileInfo(tempData);
            const mailExiste = await CataLogueService.checkMail({
                email: profilData.mail,
            });
            if (response.data.otp_verification_required) {
                setOtpRequired(true);
                startResendTimer();
                if (mailExiste.data.exists) {
                    const clientId = mailExiste.data.client.id;
                    await CataLogueService.updateShopClientById(clientId, {
                        nom: tempData.last_name,
                        prenom: tempData.first_name,
                        email: tempData.mail,
                        telephone: tempData.contact,
                        adresse: tempData.adresse,
                    });
                }
            } else {
                if (mailExiste.data.exists) {
                    const clientId = mailExiste.data.client.id;
                    await CataLogueService.updateShopClientById(clientId, {
                        nom: tempData.last_name,
                        prenom: tempData.first_name,
                        telephone: tempData.contact,
                        adresse: tempData.adresse,
                    });
                }
                await fetchProfil();
                setIsEditing(false);
                notifyService.success("Les informations personnelles ont été modifiées avec succès");
            }
            setErrors({});
        } catch (error) {
            console.error("❌ Erreur lors de la mise à jour :", error);
            const backendErrors = error("");
            if (backendErrors) {
                setErrors(backendErrors);
            } else {
                alert("Erreur lors de la mise à jour du profil !");
            }
        } finally {
            setLoading(false);
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "contact") {
            const isValid = utilService.validatePhoneNumberInput(value);
            if (!isValid) {
                setErrors((prevErrors) => ({
                    ...prevErrors,
                    [name]: "Veuillez introduire un numéro de contact valide.",
                }));
                return;
            }
        }
        setTempData((prevData) => ({ ...prevData, [name]: value }));
    };

    if (isLoading) {
        return <LaodingPersonnalInfo />;
    }

    if (!profilData) {
        return (
            <div className="alert alert-warning text-center my-4">
                Impossible de charger les informations du profil.
            </div>
        );
    }

    const handleConfirmOtp = async () => {
        setOtpError(null);
        if (!otpCode || otpCode.length !== 6 || isNaN(otpCode)) {
            setOtpError("Le code doit comporter 6 chiffres.");
            return;
        }

        setLoading(true);
        try {
            await CataLogueService.confirmOtp(otpCode);
            setOtpRequired(false);
            setOtpCode("");

            await fetchProfil();
            setIsEditing(false);
            notifyService.success(
                "Les informations personnelles, y compris l’adresse e-mail, ont été modifiées avec succès",
            );
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Erreur lors de la vérification du code.";
            setOtpError(errorMessage);
        } finally {
            setLoading(false);
            setIsLoadingProfil(false);
        }
    };

    const startResendTimer = (initialTime = 60) => {
        setResendTimer(initialTime);
        setCanResend(false);
    };

    const handleResendOtp = async () => {
        setCanResend(false);
        setResendTimer(60);
        setOtpError(null);

        try {
            setLoading(true);
            const response = await CataLogueService.updateProfileInfo(tempData);

            if (response.data.otp_verification_required) {
                setSuccessMessage("Un nouveau code a été envoyé à votre nouveau courriel !");
            }
        } catch (error) {
            setOtpError("Erreur lors du renvoi du code.");
        } finally {
            setLoading(false);
        }
    };
    return (
        <Card className="shadow-sm mb-4">
            <Card.Header className="h5 d-flex justify-content-between align-items-center">
                <span className="mb-0 fw-bold">Informations personnelles</span>
                {!isEditing ? (
                    <i
                        className="bi bi-pencil-square fs-4 text-primary update-catalogue"
                        onClick={handleEdit}
                        title="Modifier"
                    ></i>
                ) : (
                    <div className="d-flex justify-content-end button-group-profil">
                        <Button variant="secondary" onClick={handleCancel} disabled={loading}>
                            <i className="bi bi-x-circle me-1"></i> Annuler
                        </Button>
                        <Button className="asako-btn asako-btn-primary" onClick={handleSave} disabled={loading}>
                            {loading ? (
                                <>
                                    <Spinner animation="border" size="sm" /> modification...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle me-1"></i> Sauvegarder
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6}>
                        {isEditing ? (
                            <>
                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Nom :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre nom"
                                            name="last_name"
                                            value={tempData.last_name || ""}
                                            onChange={handleChange}
                                            required
                                            isInvalid={!!errors.last_name}
                                        />
                                        {errors.last_name && (
                                            <Form.Text className="text-danger">{errors.last_name}</Form.Text>
                                        )}
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Prénom :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre prenom"
                                            name="first_name"
                                            value={tempData.first_name || ""}
                                            onChange={handleChange}
                                            required
                                            isInvalid={!!errors.first_name}
                                        />
                                        {errors.first_name && (
                                            <Form.Text className="text-danger">{errors.first_name}</Form.Text>
                                        )}
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Mail :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="email"
                                            placeholder="Votre email"
                                            name="mail"
                                            value={tempData.mail || ""}
                                            onChange={handleChange}
                                            required
                                            isInvalid={!!errors.mail}
                                        />
                                        {errors.mail && <Form.Text className="text-danger">{errors.mail}</Form.Text>}
                                    </Col>
                                </Form.Group>
                            </>
                        ) : (
                            <>
                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Nom :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre nom"
                                            name="last_name"
                                            value={tempData.last_name || ""}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Prénom :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre prenom"
                                            name="first_name"
                                            value={tempData.first_name || ""}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Mail :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="email"
                                            placeholder="Votre email"
                                            name="mail"
                                            value={tempData.mail || ""}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </Col>
                                </Form.Group>
                            </>
                        )}
                    </Col>

                    <Col md={6}>
                        {isEditing ? (
                            <>
                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Contact :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre contact"
                                            name="contact"
                                            value={tempData.contact || ""}
                                            onChange={handleChange}
                                            required
                                            isInvalid={!!errors.contact}
                                        />
                                        {errors.contact && (
                                            <Form.Text className="text-danger">{errors.contact}</Form.Text>
                                        )}
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Adresse :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre adresse"
                                            name="adresse"
                                            value={tempData.adresse || ""}
                                            onChange={handleChange}
                                            required
                                            isInvalid={!!errors.adresse}
                                        />
                                        {errors.adresse && (
                                            <Form.Text className="text-danger">{errors.adresse}</Form.Text>
                                        )}
                                    </Col>
                                </Form.Group>
                            </>
                        ) : (
                            <>
                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Contact :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre contact"
                                            name="contact"
                                            value={tempData.contact || ""}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </Col>
                                </Form.Group>

                                <Form.Group as={Row} className="mb-1 align-items-center">
                                    <Form.Label column sm={3} className="fw-semibold">
                                        Adresse :
                                    </Form.Label>
                                    <Col sm={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Votre adresse"
                                            name="adresse"
                                            value={tempData.adresse || ""}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </Col>
                                </Form.Group>
                            </>
                        )}
                    </Col>
                </Row>
            </Card.Body>
            <OtpValidationModal
                show={otpRequired}
                onCancel={() => {
                    setOtpRequired(false);
                    setOtpError(null);
                    setOtpCode("");
                    setResendTimer(0);
                }}
                onConfirm={handleConfirmOtp}
                otpCode={otpCode}
                setOtpCode={setOtpCode}
                otpError={otpError}
                loading={loading}
                targetMail={tempData.mail}
                resendTimer={resendTimer}
                canResend={canResend}
                handleResendOtp={handleResendOtp}
            />
        </Card>
    );
};

export default ProfilInfos;
