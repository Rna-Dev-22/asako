import React, { useState } from 'react';
import FormRequired from 'components/FormRequired';
import CataLogueService from 'services/catalogueService';
import notifyService from 'services/notifyService';
import { Spinner } from 'react-bootstrap';
import { useHistory } from 'react-router-dom';
import { useCatalogue } from 'routes/CatalogueContext';
import utilService from 'services/utilService';

const CatalogueRegister = ({ toggleForm, setIsLogin, setPasswordDefautl, setMailDefault }) => {
    const { catalogueGlobal, setCatalogueGlobal } = useCatalogue();
    const history = useHistory();

    const [passwordVisible, setPasswordVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        mail: '',
        contact: '',
        adresse: '',
        password: '',
        confirm_password: ''
    });

    const [loading, setLoading] = useState(false);
    const maxPassWord = 6;

    const maxContact = 13;
    const minContact = 10;

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleChange = (e) => {
        const { id, value } = e.target;
        const key = id.replace('register-', '');
        if (key === 'contact') {
            if (!utilService.validatePhoneNumberInput(value)) {
                setErrorMessage("Veuillez introduire un contact valide.");
                return;
            }
        }
        setErrorMessage('');
        setFormData(prevData => ({
            ...prevData,
            [key]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (formData.password !== formData.confirm_password) {
            setErrorMessage('Les mots de passe ne correspondent pas.');
            return;
        }

        if ((formData.password.length) < maxPassWord) {
            setErrorMessage('Le mot de passe doit contenir au moins 6 caractères.')
            return;
        }

        if (
            (formData.contact.startsWith('+') && formData.contact.length !== maxContact) ||
            (!formData.contact.startsWith('+') && formData.contact.length !== minContact)
        ) {
            setErrorMessage('Veuillez introduire soit 03... (10 chiffres) soit +261... (13 caractères) pour votre contact.');
            return;
        }

        try {
            const dataToSend = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                mail: formData.mail,
                contact: formData.contact,
                adresse: formData.adresse,
                password: formData.password
            };

            setLoading(true);
            await CataLogueService.register(dataToSend);

            setFormData({
                first_name: '',
                last_name: '',
                mail: '',
                contact: '',
                adresse: '',
                password: '',
                confirm_password: ''
            });

            notifyService.success("inscription réussie")
            setMailDefault(formData.mail);
            setPasswordDefautl(formData.password);

            if (catalogueGlobal != "") {
                history.push(`/catalogue/${catalogueGlobal}`);
            }
            else {
                history.push(`/catalogue-profil`)
            }

        } catch (error) {
            console.error("❌ Erreur API :", error);
            const message = error.response?.data?.message || "Cet email possède déjà un compte.";
            setErrorMessage(message);
        } finally {
            setLoading(false)
        }
    };



    return (
        <form onSubmit={handleSubmit} className="auth-form register-form">
            {errorMessage && (
                <div className="alert alert-danger mt-3 mb-4" role="alert">
                    {errorMessage}
                </div>
            )}

            <div className="row">
                <div className="col-md-6 form-group">
                    <label htmlFor="register-first-name">Prénom <FormRequired /> </label>
                    <input
                        type="text"
                        id="register-first_name"
                        className="form-control"
                        placeholder="Prénom"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="col-md-6 form-group">
                    <label htmlFor="register-last-name">Nom <FormRequired /> </label>
                    <input
                        type="text"
                        id="register-last_name"
                        className="form-control"
                        placeholder="Nom"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                    />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="register-mail">Email <FormRequired /> </label>
                <input
                    type='email'
                    id="register-mail"
                    className="form-control"
                    placeholder="Adresse email"
                    value={formData.mail}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="register-contact">Contact <FormRequired /> </label>
                <input
                    type="tel"
                    id="register-contact"
                    className="form-control"
                    placeholder="Numéro de contact"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="register-adresse">Adresse <FormRequired /></label>
                <input
                    type="text"
                    id="register-adresse"
                    className="form-control"
                    placeholder="Adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="register-password">Mot de passe <FormRequired /> </label>
                <div className="input-group">
                    <input
                        type={passwordVisible ? "text" : "password"}
                        id="register-password"
                        className="form-control"
                        placeholder="Mot de passe"
                        value={formData.password}
                        onChange={handleChange}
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
                <label htmlFor="register-confirm-password">Confirmation Mot de passe <FormRequired /> </label>
                <div className="input-group">
                    <input
                        type={passwordVisible ? "text" : "password"}
                        id="register-confirm_password"
                        className="form-control"
                        placeholder="Confirmez votre mot de passe"
                        value={formData.confirm_password}
                        onChange={handleChange}
                        required
                    />
                    <div className="input-group-append">
                        <span className="input-group-text" onClick={togglePasswordVisibility}>
                            <i className={`mdi ${passwordVisible ? 'mdi-eye-off' : 'mdi-eye'}`}></i>
                        </span>
                    </div>
                </div>
            </div>

            <button type="submit" className="asako-btn asako-btn-primary btn-block mt-4" disabled={loading}>
                {loading ? (<><Spinner animation="border" size="sm" /> Inscription...</>) : "S'inscrire"}
            </button>

            <p className="mt-3 text-center">
                Déjà un compte ? <span className="link-toggle" onClick={toggleForm}>Se Connecter</span>
            </p>
        </form>
    );
};

export default CatalogueRegister;