import React from "react";
import { useParams } from "react-router-dom";

const Catalogue = () => {
    const { name } = useParams();

    return (
        <div className="container text-center mt-5">
            <h1>{name}</h1>
            <p className="text-muted">Voici votre catalogue client personnalisé </p>
        </div>
    );
};

export default Catalogue;
