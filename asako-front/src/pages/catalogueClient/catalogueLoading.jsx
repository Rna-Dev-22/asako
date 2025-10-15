import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../assets/styles/components/_calalogueLoading.scss"

export default function CatalogueLoading() {
    const skeletonCards = Array.from({ length: 8 });

    return (
        <div className="skeleton-main d-flex flex-column align-items-center justify-content-center">
            <div className="skeleton-header mb-1"></div>
            <div className="skeleton-toolbar d-flex align-items-center justify-content-between flex-wrap w-90 mb-3">
                <div className="skeleton-search"></div>
                <div className="skeleton-button"></div>
            </div>
            <div className="skeleton-grid">
                {skeletonCards.map((_, index) => (
                    <div className="skeleton-item" key={index}>
                        <div className="skeleton-card">
                            <div className="skeleton-img mb-2"></div>
                            <div className="skeleton-line short mb-1"></div>
                            <div className="skeleton-line long"></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
