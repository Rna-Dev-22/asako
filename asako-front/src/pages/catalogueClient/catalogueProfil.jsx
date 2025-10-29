import React, { useEffect, useState } from "react";
import CataLogueService from "services/catalogueService";
import { useHistory, useLocation } from "react-router-dom";
import {Button} from "react-bootstrap";
import { useCatalogue } from "routes/CatalogueContext";
import notifyService from "services/notifyService";

export default function CatalogueProfil() {
    const [profilData, setProfilData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const history = useHistory();
    const location = useLocation();

    const { catalogueGlobal, setCatalogueGlobal } = useCatalogue();

    const fetchProfil = async () => {
        try {
            let response = await CataLogueService.profil(history.push);
            setProfilData(response.data.user);
            setIsLoading(false);

            console.log("Données du profil stockées:", response.data.user);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tokenFromUrl = params.get('token');

        if (tokenFromUrl) {
            localStorage.setItem("asakoCustomTokenId", tokenFromUrl);
            history.replace('/catalogue-profil');
        } else {
            fetchProfil();
        }

    }, [location.search, history]);

    if (isLoading) {
        return <div>Chargement du profil...</div>;
    }

    if (!profilData) {
        return <div>Impossible de charger les données du profil.</div>;
    }

    const handleLogout = async () => {
        try {
            await CataLogueService.logout(history.push); 
            setProfilData(null);
            notifyService.success("deconnexion réussie")

            if (catalogueGlobal != "") {
                history.push(`/catalogue/${catalogueGlobal}`);
            }
            else {
                history.push(`/catalogue-profil/Login`);
            }
            
        } catch (err) {
            console.error("Erreur lors de la déconnexion:", err);
            if (catalogueGlobal != "") {
                history.push(`/catalogue/${catalogueGlobal}`);
            }
            else {
                history.push(`/catalogue-profil/Login`);
            }
        }
    };

    return (
        <div className="alert alert-danger mt-3 mb-4" role="alert">
            <h1>Profil de l'utilisateur</h1>
            <h1>Nom: {profilData.last_name}</h1>
            <h1>Prénom: {profilData.first_name}</h1>
            <h1>Mail: {profilData.mail}</h1>
            <Button
                className="asako-btn asako-btn-primary-reverse d-flex align-items-center justify-content-center btn-connexion"
                onClick={handleLogout}
            >
                <i className="bi bi-person me-2" />
                <span>Deconnexion</span>
            </Button>
        </div>
    )
}