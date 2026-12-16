import React, { useState } from "react";
import { Modal, Form, Button, Spinner, Alert } from "react-bootstrap";

const OtpValidationModal = ({
    show,
    onCancel,
    onConfirm,
    otpCode,
    setOtpCode,
    otpError,
    loading,
    targetMail,
    resendTimer,
    canResend,
    handleResendOtp,
}) => {
    const [resendLoading, setResendLoading] = useState(false);
    const [resendFeedback, setResendFeedback] = useState(null);

    const handleResendClick = async () => {
        setResendLoading(true);
        setResendFeedback(null);
        try {
            await handleResendOtp();
            setResendFeedback({ message: "Nouveau code envoyé ! Vérifiez votre boîte mail.", variant: "success" });
        } catch (error) {
            setResendFeedback({ message: "Erreur lors du renvoi. Veuillez réessayer.", variant: "danger" });
        } finally {
            setResendLoading(false);
        }
    };

    const isConfirmDisabled = loading || otpCode.length !== 6;

    return (
        <Modal show={show} onHide={onCancel} backdrop="static" keyboard={false} centered>
            <Modal.Header closeButton>
                <Modal.Title className="text-white">
                    <span role="img" aria-label="Cadenas">
                        🔐
                    </span>{" "}
                    Confirmation d'E-mail
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <p>
                    Pour valider votre nouvelle adresse, nous avons envoyé un code de confirmation à
                    <br />
                    <strong className="text-primary">{targetMail}</strong>.
                </p>
                <p className="mt-2 text-muted small">Ce code est valide pendant 10 minutes.</p>

                {resendFeedback && (
                    <Alert variant={resendFeedback.variant} dismissible onClose={() => setResendFeedback(null)}>
                        {resendFeedback.message}
                    </Alert>
                )}

                <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Code de vérification (6 chiffres)</Form.Label>
                    <Form.Control
                        type="tel"
                        maxLength="6"
                        value={otpCode}
                        onChange={(e) => {
                            setOtpCode(e.target.value.replace(/[^0-9]/g, ""));
                            setResendFeedback(null);
                        }}
                        isInvalid={!!otpError}
                        placeholder="______"
                        className="text-center h3"
                        autoFocus
                    />
                    {otpError && <Form.Text className="text-danger">{otpError}</Form.Text>}
                </Form.Group>

                <div className="d-flex justify-content-end">
                    <Button
                        variant="link"
                        onClick={handleResendClick}
                        disabled={resendLoading || !canResend || loading}
                        className="p-0 small"
                    >
                        {resendLoading ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                    className="me-1"
                                />
                                Envoi...
                            </>
                        ) : canResend ? (
                            "Renvoyer le code"
                        ) : (
                            `Disponible dans ${resendTimer}s`
                        )}
                    </Button>
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onCancel} disabled={loading || resendLoading}>
                    Annuler
                </Button>
                <Button className="asako-btn asako-btn-primary" onClick={onConfirm} disabled={isConfirmDisabled}>
                    {loading ? (
                        <>
                            <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-1"
                            />
                            Vérification...
                        </>
                    ) : (
                        "Valider le code"
                    )}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default OtpValidationModal;
