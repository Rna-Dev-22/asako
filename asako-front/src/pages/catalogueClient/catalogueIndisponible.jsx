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
            <div class="d-flex justify-content-center align-items-center vh-100">
                <div class="catalogue-indisponible text-center">
                    <div class="mx-3 my-3">
                        <i class="bi bi-exclamation-triangle-fill text-warning fs-1 mb-3 icone-alert"></i>
                        <h1 className="text-haut">Catalogue Indisponible</h1>
                        <p className="text-bas">Le catalogue n'est pas accessible pour le moment.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
