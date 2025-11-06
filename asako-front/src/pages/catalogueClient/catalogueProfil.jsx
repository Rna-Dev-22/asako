import React, { useEffect, useState } from "react";
import CataLogueService from "services/catalogueService";
import { useHistory, useLocation } from "react-router-dom";
import { useCatalogue } from "routes/CatalogueContext";
import notifyService from "services/notifyService";
import LaodingProfil from "./profil/LoadingProfil";
import ProfilClient from "./profil/ProfilClient";

export default function CatalogueProfil() {
    const [profilData, setProfilData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingProfil, setIsLoadingProfil] = useState(false);

    const history = useHistory();
    const location = useLocation();

    const { catalogueGlobal, setCatalogueGlobal } = useCatalogue();

    const fetchProfilFirst = async () => {
        try {
            let response = await CataLogueService.profil(history.push);
            setProfilData(response.data.user);
            setIsLoading(false);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            setIsLoading(false);
        }
    };

    const fetchProfil = async () => {
        try {
            let response = await CataLogueService.profil(history.push);
            setProfilData(response.data.user);
            setIsLoadingProfil(false);
        } catch (err) {
            console.error("Erreur fetchProfil:", err);
            setIsLoadingProfil(false);
        }
    };


    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tokenFromUrl = params.get('token');

        if (tokenFromUrl) {
            localStorage.setItem("asakoCustomTokenId", tokenFromUrl);
            history.replace('/catalogue-profil');
        } else {
            fetchProfilFirst();
        }

    }, [location.search, history]);

    useEffect(() => {
        if (isLoadingProfil) {
            fetchProfil();
        }
    }, [isLoadingProfil]);

    if (isLoading) {
        return <LaodingProfil/> ;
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
        <ProfilClient 
            profilData={profilData}
            handleLogout={handleLogout}
            isLoadingProfil={isLoadingProfil}
            setIsLoadingProfil={setIsLoadingProfil}
        />
    )
}