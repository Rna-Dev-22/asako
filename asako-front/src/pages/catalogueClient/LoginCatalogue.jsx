import React from "react";
import CatalogueAuthFormContainer from "./Auth/CatalogueAuthFormContainer";
import CatalogueAuthSidebar from "./Auth/CatalogueAuthSidebar";
import "../../assets/styles/components/_AuthPage.scss"

export default function LoginCatalogue() {
    const handleBack = () => {
        window.history.back(); // ou useNavigate(-1) si tu es avec react-router
    };
    return (
        <div className="auth-page">
            <CatalogueAuthSidebar />
            <div className="auth-page__form-wrapper">
                <div className="auth-page__back-button">
                    <i
                        className="bi bi-arrow-left back-icon"
                        role="button"
                        title="retour"
                        onClick={handleBack}
                    ></i>
                </div>
                <CatalogueAuthFormContainer />
            </div>
        </div>
    )
}