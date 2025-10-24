import React, { useState } from 'react';
import FormRequired from 'components/FormRequired';

const CatalogueRegister = ({ toggleForm }) => {
    const [passwordVisible, setPasswordVisible] = useState(false);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Tentative d'inscription");
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form register-form">
            <h2>Créez votre compte</h2>

            <div className="row">
                <div className="col-md-6 form-group">
                    <label htmlFor="register-first-name">Prénom <FormRequired/> </label>
                    <input type="text" id="register-first-name" className="form-control" placeholder="Prénom" required />
                </div>
                <div className="col-md-6 form-group">
                    <label htmlFor="register-last-name">Nom <FormRequired/> </label>
                    <input type="text" id="register-last-name" className="form-control" placeholder="Nom" required />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="register-mail">Email <FormRequired/> </label>
                <input type="email" id="register-mail" className="form-control" placeholder="Adresse email" required />
            </div>

            <div className="form-group">
                <label htmlFor="register-contact">Contact (Téléphone/Adresse)</label>
                <input type="text" id="register-contact" className="form-control" placeholder="Numéro de contact" />
            </div>

            <div className="form-group">
                <label htmlFor="register-password">Mot de passe <FormRequired/> </label>
                <div className="input-group">
                    <input
                        type={passwordVisible ? "text" : "password"}
                        id="register-password"
                        className="form-control"
                        placeholder="Mot de passe"
                        required
                    />
                    <div className="input-group-append">
                        <span className="input-group-text" onClick={togglePasswordVisibility}>
                            <i className={`mdi ${passwordVisible ? 'mdi-eye-off' : 'mdi-eye'}`}></i>
                        </span>
                    </div>
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="register-confirm-password">Confirmation Mot de passe <FormRequired/> </label>
                <div className="input-group">
                    <input
                        type={passwordVisible ? "text" : "password"}
                        id="register-confirm-password"
                        className="form-control"
                        placeholder="Confirmez votre mot de passe"
                        required
                    />
                    <div className="input-group-append">
                        <span className="input-group-text" onClick={togglePasswordVisibility}>
                            <i className={`mdi ${passwordVisible ? 'mdi-eye-off' : 'mdi-eye'}`}></i>
                        </span>
                    </div>
                </div>
            </div>

            <button type="submit" className="asako-btn asako-btn-primary btn-block mt-4">S'inscrire</button>

            <p className="mt-3 text-center">
                Déjà un compte ? <span className="link-toggle" onClick={toggleForm}>Se Connecter</span>
            </p>
        </form>
    );
};

export default CatalogueRegister;