import React, { useEffect, useContext, useState } from "react";
import { createContext } from "react";
import projectService from "services/projectService";

const ProjectLookupContext = createContext();

export const ProjectLookupProvider = ({ children } ) => {
    const [types, setTypes] = useState([]);
    const [remunerationTypes, setRemunerationTypes] = useState([]);
    // const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLookups = async () => {
        try {
            const [types, remunarationTypes] = await Promise.all([
                projectService.getAllTypeProject(),
                projectService.getAllRemunerationTypes(),
            ]);

            setTypes(types || []);
            setRemunerationTypes(remunarationTypes || []);
        } catch (error) {
            console.error(error);
        } finally {
            // setLoading(false);
        }
        };

        fetchLookups();
    }, []);

    return (
        <ProjectLookupContext.Provider value={{ 
            types,
            remunerationTypes
        }}>
            {children}
        </ProjectLookupContext.Provider>
    );
}

export const useProjectLookup = () => useContext(ProjectLookupContext);