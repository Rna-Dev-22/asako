import React, { useState, useEffect } from "react";
import { Form, Spinner } from "react-bootstrap";
import { useLocation, useHistory } from "react-router-dom";
import clientService from "services/clientService";
import "../../../assets/css/client/auth/ResetPassword.scss";

const ResetPassword = () => {
    const location = useLocation();
    const history = useHistory();
    const params = new URLSearchParams(location.search);
    const [email] = useState(params.get("email") || "");
    const [code] = useState(params.get("code") || "");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");
    const [passwordMatchError, setPasswordMatchError] = useState("");

    useEffect(() => {
        if (!email || !code) {
            setMessage("Les Paramètres de réinitialisation sont manquants ou invalides.");
            setMessageType("error");
        }
    }, [email, code]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setMessageType("error");

        if (password !== passwordConfirm) {
            setPasswordMatchError("Les mots de passe ne correspondent pas.");
            return;
        }
        setPasswordMatchError("");

        setLoading(true);

        try {
            await clientService.resetPassword(email, code, password, passwordConfirm);
            setMessage("Mot de passe réinitialisé avec succès. Redirection...");
            setMessageType("success");

            setTimeout(() => history.push("/login"), 2500);
        } catch (err) {
            setMessage(err.response?.data?.message || "Erreur lors de la réinitialisation. Veuillez réessayer.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <h2>Réinitialiser le mot de passe</h2>

                <Form onSubmit={handleSubmit} className="auth-form">
                    <Form.Group controlId="formNewPassword">
                        <Form.Label>Nouveau mot de passe</Form.Label>
                        <Form.Control
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </Form.Group>

                    <Form.Group controlId="formConfirmPassword">
                        <Form.Label>Confirmer mot de passe</Form.Label>
                        <Form.Control
                            type="password"
                            value={passwordConfirm}
                            onChange={(e) => {
                                setPasswordConfirm(e.target.value);
                                setPasswordMatchError("");
                            }}
                            required
                            isInvalid={!!passwordMatchError}
                        />
                        {/* Affichage de l'erreur de non-correspondance */}
                        <Form.Control.Feedback type="invalid">{passwordMatchError}</Form.Control.Feedback>
                    </Form.Group>

                    {/* Affichage du message de succès/erreur API */}
                    {message && <div className={`auth-message ${messageType}`}>{message}</div>}

                    <button
                        className="auth-button"
                        type="submit"
                        disabled={loading || !password || !passwordConfirm || passwordMatchError}
                    >
                        {loading ? <Spinner animation="border" size="sm" /> : "Réinitialiser"}
                    </button>
                </Form>
            </div>
        </div>
    );
};

export default ResetPassword;
