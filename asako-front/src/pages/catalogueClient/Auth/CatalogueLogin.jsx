import React, { useState } from "react";
import FormRequired from "components/FormRequired";
import notifyService from "services/notifyService";
import CataLogueService from "services/catalogueService";
import { Spinner } from "react-bootstrap";
import { useHistory } from "react-router-dom";
import { useCatalogue } from "routes/CatalogueContext";

const CatalogueLogin = ({ toggleForm, mailDefault, passwordDefautl }) => {
    const { catalogueGlobal } = useCatalogue();
    const history = useHistory();

    const [formData, setFormData] = useState({
        email: mailDefault,
        password: passwordDefautl,
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id === "login-mail" ? "email" : "password"]: value,
        }));
    };

    const handleBack = () => {
        if (catalogueGlobal !== "") {
            history.push(`/catalogue/${catalogueGlobal}`);
        } else {
            history.push(`/catalogue-profil`);
        }
    };

    const [passwordVisible, setPasswordVisible] = useState(false);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            setLoading(true);
            const success = await CataLogueService.login(formData.email, formData.password);
            if (success) {
                notifyService.success("Connexion réussie");
                handleBack();
            }
        } catch (err) {
            console.error("❌ Erreur de connexion :", err);
            const message = err.response?.data?.message || "Identifiants incorrects ou erreur serveur.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const [error, setError] = useState("");

    return (
        <form onSubmit={handleSubmit} className="auth-form login-form">
            {error && (
                <div className="text-center alert alert-danger mt-3 mb-4" role="alert">
                    {error}
                </div>
            )}

            <div className="form-group">
                <label htmlFor="login-mail">
                    Email <FormRequired />{" "}
                </label>
                <input
                    type="email"
                    id="login-mail"
                    className="form-control"
                    placeholder="Votre email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="login-password">
                    Mot de passe <FormRequired />{" "}
                </label>
                <div className="input-group">
                    <input
                        type={passwordVisible ? "text" : "password"}
                        id="login-password"
                        className="form-control"
                        placeholder="Votre mot de passe"
                        required
                        value={formData.password}
                        onChange={handleChange}
                    />
                    <div className="input-group-append">
                        <span className="input-group-text" onClick={togglePasswordVisibility}>
                            <i className={`mdi ${passwordVisible ? "mdi-eye-off" : "mdi-eye"}`}></i>
                        </span>
                    </div>
                </div>
            </div>

            <button type="submit" className="asako-btn asako-btn-primary btn-block mt-4" disabled={loading}>
                {loading ? (
                    <>
                        <Spinner animation="border" size="sm" /> En connection...
                    </>
                ) : (
                    "Connecter"
                )}
            </button>

            <p className="mt-3 text-center">
                Pas encore de compte ?{" "}
                <span className="link-toggle" onClick={toggleForm}>
                    S'inscrire
                </span>
            </p>
        </form>
    );
};

export default CatalogueLogin;
