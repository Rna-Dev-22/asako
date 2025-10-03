import React, { useState } from "react";
import { Form, Spinner } from "react-bootstrap";
import { useHistory, useLocation } from "react-router-dom";
import clientService from "services/clientService";
import "../../../assets/css/client/auth/verifyCode.scss";

const VerifyCode = () => {
  const location = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(location.search);
  const email = params.get("email") || "";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await clientService.verifyCode(email, code); 
      setMessageType("success");
      setTimeout(() => {
          history.push(`/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`);
      }, 500);

    } catch (err) {
      setMessage(err.response?.data?.message || "Code invalide. Veuillez réessayer.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Vérification du code</h2>
        
        {/* Afficher l'email pour une meilleure UX */}
        <p className="auth-subtitle">
          Entrez le code envoyé à <strong className="email-display">{email}</strong>.
        </p>
        <Form onSubmit={handleSubmit} className="auth-form">
            
          <Form.Group controlId="formVerificationCode">
            <Form.Label>Code de vérification (6 chiffres)</Form.Label>
            <Form.Control
              type="text"
              inputMode="numeric" 
              pattern="\d{6}" 
              value={code}
              onChange={(e) => setCode(e.target.value.slice(0, 6))}
              required
              autoFocus
            />

          </Form.Group>
          {message && <div className={`auth-message ${messageType}`}>{message}</div>}
          <button className="auth-button" type="submit" disabled={loading || code.length < 6}>
            {loading ? <Spinner animation="border" size="sm" /> : "Vérifier le code"}
          </button>
        </Form>
      </div>
    </div>
  );
};

export default VerifyCode;