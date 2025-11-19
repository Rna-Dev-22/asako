import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import CatalogueLoading from "pages/catalogueClient/catalogueLoading";
import CatalogueView from "pages/catalogueClient/catalogueView";
import CatalogueIndisponible from "pages/catalogueClient/catalogueIndisponible";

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
            <CatalogueLoading />
        );
    }

    if (!exists) {
        return (
            <CatalogueIndisponible />
        );
    }
    if (project.an_bolean_catalogue === 0) {
        return (
            <CatalogueIndisponible />
        );
    }
    if (project.an_bolean_catalogue === 1)
        return (
            <CatalogueView
                idProjet={project.id}
                catalogueName={project.catalogue_name}
                projectName={project.name}
                show_oos={project.show_oos}
            />
        );
};

export default Catalogue;
