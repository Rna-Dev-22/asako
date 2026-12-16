// src/pages/Login.js

import React, { useEffect, useState } from "react";
import { Alert, Form, Spinner } from "react-bootstrap";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import clientService from "services/clientService";
import { LOGIN_MESSAGE_KEY } from "config/axiosConfig";
import { useProfil } from "contexts/ProfilContext.jsx";
import "../../../assets/css/client/auth/login.scss";

const Login = () => {
    const { setUserInfo } = useProfil();
    const [mail, setMail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(undefined);
    const history = useHistory();

    // Message laissé avant une déconnexion forcée (ex. accès refusé à un projet)
    useEffect(() => {
        const message = sessionStorage.getItem(LOGIN_MESSAGE_KEY);
        if (message) {
            sessionStorage.removeItem(LOGIN_MESSAGE_KEY);
            toast.error(message);
        }
    }, []);

    const goToForgotPassword = () => {
        history.push("/forgot-password");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const isLoggedIn = await clientService.login(mail, password);
            if (isLoggedIn) {
                clientService
                    .me()
                    .then((result) => {
                        setUserInfo(result);
                    })
                    .catch((error) => console.error(error));
                history.push("/projects/choose");
            }
        } catch (error) {
            setError(error.response?.data?.error || "Information de connexion erronée");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login__container">
            <a href="home" className="home">
                Accueil
            </a>
            <div className="login__image">
                <img src="./assets/img/login.png" alt="login background" />
            </div>
            <div className="login__form--container">
                <div className="parent">
                    <h2 className="text-center mb-4">Se connecter</h2>
                    {!!error && (
                        <Alert key={"danger"} variant="danger">
                            {error}
                        </Alert>
                    )}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group controlId="formBasicEmail" className="login__form--input">
                            <label>
                                <i className="bi bi-envelope"></i>
                                Email
                            </label>
                            <Form.Control
                                type="email"
                                placeholder="Entrer votre email"
                                value={mail}
                                name="mail"
                                onChange={(e) => setMail(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group controlId="formBasicPassword" className="login__form--input">
                            <label>
                                <i className="bi bi-lock"></i>
                                Mot de passe
                            </label>
                            <Form.Control
                                type="password"
                                name="password"
                                placeholder="Entrer votre mot de passe"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>
                        <button className="login__submit" type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    Connexion <Spinner size="sm" />
                                </>
                            ) : (
                                "Se Connecter"
                            )}
                        </button>
                        <div className="forgotPassword">
                            <button type="button" onClick={goToForgotPassword} className="btn btn-link">
                                Mot de passe oublié ?
                            </button>
                        </div>
                    </Form>
                    <hr />
                    <p className="nousContacter">
                        Si vous n'avez pas encore de compte, veuillez <span>nous contacter</span>
                    </p>
                    <button className="login__submit">Nous contacter</button>
                </div>
            </div>
        </div>
    );
};

export default Login;
