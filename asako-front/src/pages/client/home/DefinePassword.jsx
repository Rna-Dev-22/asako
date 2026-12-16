import React, { useState } from "react";
import { Form, Alert } from "react-bootstrap";
import clientService from "services/clientService";
import { useHistory } from "react-router-dom";
import { useLocation } from "react-router-dom";
import "../../../assets/css/client/auth/login.scss";

const DefinePassword = () => {
    const history = useHistory();
    const query = new URLSearchParams(useLocation().search);
    const uid = query.get("uid");
    const [formData, setFormData] = useState({
        uid: uid,
        password: "",
        password_confirmation: "",
    });

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (formData.password.length < 6) {
            setErrorMessage("Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }

        if (formData.password !== formData.password_confirmation) {
            setErrorMessage("Le mot de passe et sa confirmation ne correspondent pas.");
            return;
        }

        try {
            const response = await clientService.NewPassword(
                formData.uid,
                formData.password,
                formData.password_confirmation,
            );

            setSuccessMessage(response.message);
            setTimeout(() => {
                history.push(`/projects`);
            }, 2000);
        } catch (error) {
            if (error.message) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage("Une erreur est survenue. Veuillez réessayer.");
            }
        }
    };

    return (
        <div className="login__container">
            <div className="login__image">
                <img src="./assets/img/login.png" alt="login background" />
            </div>
            <div className="login__form--container">
                <div className="parent">
                    <h2 className="text-center mb-4">Nouveau Mot de Passe</h2>
                    {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
                    {successMessage && <Alert variant="success">{successMessage}</Alert>}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group controlId="formBasicPassword" className="login__form--input">
                            <label>
                                <i className="bi bi-lock"></i>
                                Mot de passe
                            </label>
                            <Form.Control
                                type="password"
                                name="password"
                                placeholder="Entrer votre mot de passe"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        <Form.Group controlId="formBasicPassword" className="login__form--input">
                            <label>
                                <i className="bi bi-lock"></i>
                                Confirmation du Mot de passe
                            </label>
                            <Form.Control
                                type="password"
                                name="password_confirmation"
                                placeholder="Entrer votre mot de passe"
                                value={formData.password_confirmation}
                                onChange={handleChange}
                            />
                        </Form.Group>
                        <button className="login__submit" type="submit">
                            Valider
                        </button>
                    </Form>
                    <hr />
                    <p className="nousContacter">
                        Veuillez définir votre <span>nouveau mot de passe</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DefinePassword;
