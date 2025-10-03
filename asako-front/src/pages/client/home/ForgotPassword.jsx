import React, { useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { useHistory } from "react-router-dom";
import clientService from "services/clientService";
import "../../../assets/css/client/auth/forgot-password.scss"; 

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const history = useHistory();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await clientService.forgotPassword(email);
      setMessage("Un code de confirmation a été envoyé à votre email.");
      setMessageType("success");
      setTimeout(() => {
        history.push(`/VerifyCode?email=${encodeURIComponent(email)}`);
      }, 3000);
    } catch (error) {
    
      const errorMessage = error.response?.data?.message || "Email introuvable ou erreur serveur.";
      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card glass-effect">
        <div className="auth-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" className="bi bi-shield-lock-fill" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M8 0c-.8 0-1.5.7-1.5 1.5V3h3V1.5A1.5 1.5 0 0 0 8 0M5 3V1.5A3.5 3.5 0 0 1 8 0a3.5 3.5 0 0 1 3.5 3.5V3h-7m5.5 5.5a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1z"/>
            <path d="M8 1a2.5 2.5 0 0 0-2.5 2.5V3h5v-.5A2.5 2.5 0 0 0 8 1m-4.354 3.354a.5.5 0 0 0-.443.443l-.005.007c-.527.27-1.036.64-1.443 1.074C1.2 6.3 1 7.1 1 8c0 2.5 2 4.5 5 5.5V16h1v-2.5c3-1 5-3.5 5-5.5 0-.9-.2-1.7-.6-2.4-.4-.4-.9-1.2-1.4-1.2l-.007-.005a.5.5 0 0 0-.443-.443C11.5 4.2 10.1 4 8 4s-3.5.2-4.354.354"/>
          </svg>
        </div>

        <h2>Mot de passe oublié ?</h2>
        <p className="auth-subtitle">
          Pas de souci. Entrez votre email et nous vous enverrons un code.
        </p>

        <Form onSubmit={handleSubmit} className="auth-form">
          <Form.Group controlId="formBasicEmail" className="form-group">
            <Form.Label>Adresse email</Form.Label>
            <Form.Control
              type="email"
              placeholder="votre.email@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className="auth-input"
            />
          </Form.Group>
          
          {message && (
            <div className={`auth-message ${messageType}`}>
              {message}
            </div>
          )}

          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? <Spinner animation="border" size="sm" /> : "Envoyer le code"}
          </button>
          
          <div className="auth-link">
            <a href="/login">← Retour à la connexion</a>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default ForgotPassword;