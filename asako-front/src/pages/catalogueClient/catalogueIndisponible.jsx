import React from "react";
import "../../assets/styles/components/_catalogueIndisponible.scss"
import CatalogueImage from "../../assets/images/Catalogue Indisponible.png";
import CatalogueLoading from "./catalogueLoading";

export default function CatalogueIndisponible() {
    return (
        <div className="cataloguenon">
            <div className="fond-blur mx-3 my-3">
                <CatalogueLoading />
            </div>
            <div className="catalogue-indisponible">
                <div className="bloc-centre">
                    <i className="bi bi-exclamation-triangle-fill text-warning icone-alert"></i>
                    <h1 className="text-haut">Le projet n’a pas de catalogue</h1>
                    <p className="text-bas">Pour voir le catalogue, veuillez contacter l’administrateur du projet.</p>
                </div>
            </div>
        </div>
    );
}
