// src/pages/ForgotPassword.js

import React, { useEffect, useState } from "react";
import { Form, Spinner  } from "react-bootstrap";
import "../../../assets/css/client/auth/forgot-password.css"; 
import { useNavigate } from "react-router-dom";
import clientService from "services/clientService";

const ForgotPassword = () => {
    const [mail, setMail] = useState("tiavina@gmail.com");
    const [password, setPassword] = useState("malalaniaina");
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            const response = await clientService.forgot-password(mail, password);
      
            if (response) {
                navigate('/');
            } 
          } catch (error) {
            alert(error.response?.data?.error || "Information de connection erronée");
          }
    }
    
    return (
    <div className="forgot-password__container">
        <div className="forgot-password__image">
            <img src="" alt="forgot-password background"/>
        </div>
        <div className="forgot-password__form--container">
            <h1>Asa-ko</h1>
            <h2 className="text-center mb-4">Se Connecter</h2>
            <Form onSubmit={handleSubmit}>
                <Form.Group controlId="formBasicEmail" className="forgot-password__form--input">
                <Form.Control
                    type="email"
                    placeholder="Email"
                    value={mail}
                    name="mail"
                    onChange={(e) => setMail(e.target.value)}
                    />
                </Form.Group>
                <button className="forgot-password__submit" type="submit">
                    Envoyer
                </button>
                <a href="sign">Se Connecter</a>
            </Form>
        </div> 
    </div>
  );
};

export default ForgotPassword;
