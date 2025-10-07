import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";

const Catalogue = () => {
    const { name } = useParams();
    const [loading, setLoading] = useState(true);
    const [project, setProject] = useState(null); 
    const [exists, setExists] = useState(null);   

    useEffect(() => {
        const fetchCatalogue = async () => {
            try {
                const result = await projectService.rearchCatalogueName(name);
                if (result.exists) {
                    setProject(result.project);
                    setExists(true);
                } else {
                    setExists(false);
                }
            } catch (error) {
                console.error("Erreur lors de la vérification du catalogue :", error);
                setExists(false);
            } finally {
                setLoading(false);
            }
        };
        fetchCatalogue();
    }, [name]);

    if (loading) {
        return (
            <div className="container text-center mt-5">
                <p>Chargement...</p>
            </div>
        );
    }

    if (!exists) {
        return (
            <div className="container text-center mt-5">
                <h1>Catalogue indisponible ❌</h1>
                <p className="text-muted">Ce catalogue n'existe pas.</p>
            </div>
        );
    }
    return (
        <div className="container text-center mt-5">
            <h1>
                {project.an_bolean_catalogue === 1
                    ? "Catalogue activé ✅"
                    : "Catalogue indisponible ❌"}
            </h1>
            <p>ID du projet : <strong>{project.id}</strong></p>
            <p>Nom du catalogue : <strong>{project.catalogue_name}</strong></p>
            <p>Nom du projet : <strong>{project.name}</strong></p>
        </div>
    );
};

export default Catalogue;
