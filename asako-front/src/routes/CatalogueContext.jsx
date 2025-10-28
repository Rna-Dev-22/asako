import React from "react";
import { createContext, useContext, useState } from "react";

const CatalogueContext = createContext();

export const CatalogueProvider = ({ children }) => {
    const [catalogueGlobal, setCatalogueGlobal] = useState("");
    return (
        <CatalogueContext.Provider value={{ catalogueGlobal, setCatalogueGlobal }}>
            {children}
        </CatalogueContext.Provider>
    );
};

export const useCatalogue = () => useContext(CatalogueContext);
