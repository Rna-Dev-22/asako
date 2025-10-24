import React, { useState } from 'react';
import FormRequired from 'components/FormRequired';

const CatalogueLogin = ({ toggleForm, mailDefault ,passwordDefautl }) => {

    const [formData, setFormData] = useState({
        email: mailDefault,
        password: passwordDefautl
    });

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [id === 'login-mail' ? 'email' : 'password']: value
        }));
    };

    const [passwordVisible, setPasswordVisible] = useState(false);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Tentative de connexion avec les données suivantes :");
        console.log("Email :", formData.email);
        console.log("Mot de passe :", formData.password);
    };

    const [error,setError] = useState("");

    return (
        <form onSubmit={handleSubmit} className="auth-form login-form">
            <h2>Connectez-vous à votre compte</h2>

            <h2>{error}</h2>

            <div className="form-group">
                <label htmlFor="login-mail">Email <FormRequired /> </label>
                <input
                    type="email"
                    id="login-mail"
                    className="form-control"
                    placeholder="Votre email"
                    value={formData.email}
                    onChange={handleChange}
                    required />
            </div>

            <div className="form-group">
                <label htmlFor="login-password">Mot de passe <FormRequired /> </label>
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
                            <i className={`mdi ${passwordVisible ? 'mdi-eye-off' : 'mdi-eye'}`}></i>
                        </span>
                    </div>
                </div>
            </div>

            <button type="submit" className="asako-btn asako-btn-primary btn-block mt-4">Se Connecter</button>

            <p className="mt-3 text-center">
                Pas encore de compte ? <span className="link-toggle" onClick={toggleForm}>S'inscrire</span>
            </p>
        </form>
    );
};

export default CatalogueLogin;