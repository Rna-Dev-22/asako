import React from "react";
import "../../assets/styles/components/_catalogueIndisponible.scss"
import CatalogueImage from "../../assets/images/Catalogue Indisponible.png";

export default function CatalogueIndisponible() {
    return (
        <div className="catalogue-indisponible">
            <img
                src={CatalogueImage}
                alt="Catalogue indisponible"
                className="catalogue-image"
            />
        </div>
    );
}
