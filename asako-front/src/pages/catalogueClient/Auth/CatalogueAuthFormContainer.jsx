import React, { useState } from 'react';
import Login from './CatalogueLogin';
import Register from './CatalogueRegister';
import "../../../assets/styles/components/_AuthForm.scss";

const CatalogueAuthFormContainer = () => {
    const [isLogin, setIsLogin] = useState(true);

    const toggleForm = () => {
        setIsLogin(!isLogin);
    };

    const [mailDefault,setMailDefault] = useState("");
    const [passwordDefautl,setPasswordDefautl]= useState("")

    return (
        <div className="auth-form-container">
            
            <div className="auth-form-container__header">
                <button
                    className={`btn ${isLogin ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setIsLogin(true)}
                >
                    Connexion
                </button>
                <button
                    className={`btn ${!isLogin ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setIsLogin(false)}
                >
                    Inscription
                </button>
            </div>
            <div className="auth-form-container__body">
                {isLogin ? <Login toggleForm={toggleForm}  mailDefault={mailDefault} passwordDefautl={passwordDefautl} /> :
                    <Register toggleForm={toggleForm} setMailDefault={setMailDefault} setPasswordDefautl={setPasswordDefautl}  setIsLogin={setIsLogin}/>
                }
            </div>
        </div>
    );
};

export default CatalogueAuthFormContainer;