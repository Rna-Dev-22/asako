import React, { useEffect, useState } from "react"; 
import CataLogueService from "services/catalogueService";

export default function CatalogueProfil() {
    const [profilData, setProfilData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchProfil = async () => {
        try {
            let response = await CataLogueService.profil();
            setProfilData(response.data.user); 
            setIsLoading(false);

            console.log("Données du profil stockées:", response.data.user);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProfil();
    }, []);

    if (isLoading) {
        return <div>Chargement du profil...</div>;
    }

    if (!profilData) {
        return <div>Impossible de charger les données du profil.</div>;
    }

    return (
        <div className="alert alert-danger mt-3 mb-4" role="alert">
            <h1>Profil de l'utilisateur</h1>
            <h1>Nom: {profilData.last_name}</h1>
            <h1>Prénom: {profilData.first_name}</h1>
            <h1>Mail: {profilData.mail}</h1>
        </div>
    )
}