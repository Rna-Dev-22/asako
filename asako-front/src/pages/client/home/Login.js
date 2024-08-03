// src/pages/Login.js

import React, { useEffect, useState } from "react";
import { Form, Spinner  } from "react-bootstrap";
import "../../../assets/css/client/auth/login.css"; 
import { useNavigate } from "react-router-dom";
import clientService from "services/clientService";

const Login = () => {
    const [mail, setMail] = useState("tiavina@gmail.com");
    const [password, setPassword] = useState("malalaniaina");
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            const response = await clientService.login(mail, password);
      
            if (response) {
                navigate('/');
            } 
          } catch (error) {
            alert(error.response?.data?.error || "Information de connection erronée");
          }
    }
    
    return (
    <div className="login__container">
        <div className="login__image">
            <img src="" alt="login background"/>
        </div>
        <div className="login__form--container">
            <h1>Asa-ko</h1>
            <h2 className="text-center mb-4">Se Connecter</h2>
            <Form onSubmit={handleSubmit}>
                <Form.Group controlId="formBasicEmail" className="login__form--input">
                <Form.Control
                    type="email"
                    placeholder="Email"
                    value={mail}
                    name="mail"
                    onChange={(e) => setMail(e.target.value)}
                    />
                </Form.Group>

                <Form.Group controlId="formBasicPassword" className="login__form--input">
                <Form.Control
                    type="password"
                    name="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    />
                </Form.Group>
                <button className="login__submit" type="submit">
                    Se connecter
                </button>
                <a href="sign">S"inscrire</a> | <a href="forgot-password">Mot de passe oublié</a>
            </Form>
        </div> 
    </div>
  );
};

export default Login;
