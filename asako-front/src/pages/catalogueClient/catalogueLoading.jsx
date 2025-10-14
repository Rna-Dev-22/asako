import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../assets/styles/components/_calalogueLoading.scss"

export default function CatalogueLoading() {
    return (
        <div className="card skeleton-card p-3">
            
            <div className="skeleton-text mb-2"></div>

            
            <div className="skeleton-image mb-2"></div>

            
            <div className="skeleton-text"></div>
        </div>
    );
}
