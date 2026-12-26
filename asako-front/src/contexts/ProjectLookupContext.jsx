import React, { useEffect, useContext, useRef, useState } from "react";
import { createContext } from "react";
import { useLocation } from "react-router-dom";
import projectService from "services/projectService";
import clientService from "services/clientService";

const ProjectLookupContext = createContext();

export const ProjectLookupProvider = ({ children }) => {
    const [types, setTypes] = useState([]);
    const [remunerationTypes, setRemunerationTypes] = useState([]);
    const loaded = useRef(false);
    const { pathname } = useLocation();

    // Ces listes demandent une connexion : sans token, l'appel renverrait 401 et
    // l'intercepteur axios redirigerait vers /login, ce qui rechargeait la page de
    // connexion en boucle. On attend donc d'être connecté ; comme la connexion
    // navigue sans recharger la page, on réessaie à chaque changement de page.
    useEffect(() => {
        if (loaded.current || !clientService.connected()) return;
        loaded.current = true;

        const fetchLookups = async () => {
            try {
                const [types, remunarationTypes] = await Promise.all([
                    projectService.getAllTypeProject(),
                    projectService.getAllRemunerationTypes(),
                ]);

                setTypes(types || []);
                setRemunerationTypes(remunarationTypes || []);
            } catch (error) {
                loaded.current = false;
                console.error(error);
            }
        };

        fetchLookups();
    }, [pathname]);

    return (
        <ProjectLookupContext.Provider
            value={{
                types,
                remunerationTypes,
            }}
        >
            {children}
        </ProjectLookupContext.Provider>
    );
};

export const useProjectLookup = () => useContext(ProjectLookupContext);
