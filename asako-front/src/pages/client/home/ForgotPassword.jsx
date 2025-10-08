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
        <i className="bi bi-envelope-check"></i>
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