import React from "react";
import "../../../assets/styles/components/_laodingpersonnalinfo.scss"

export default function LoadingPersonalInfo({ rows = 3 }) {
    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header personalInfo-header d-flex justify-content-between align-items-center">
                <div><span className="mb-0 fw-bold">Informations personnelles</span></div>
                <div className="d-flex align-items-center">
                    <div className="personalInfo-icon me-2" />
                    <div className="personalInfo-icon" />
                </div>
            </div>

            <div className="card-body">
                <div className="row g-3">
                    <div className="col-md-6">
                        {Array.from({ length: rows }).map((_, i) => (
                            <div className="personalInfo-row d-flex align-items-center mb-3" key={`l1-${i}`}>
                                <div className="personalInfo-label me-3" />
                                <div className="personalInfo-input flex-grow-1" />
                            </div>
                        ))}
                    </div>

                    <div className="col-md-6">
                        {Array.from({ length: rows }).map((_, i) => (
                            <div className="personalInfo-row d-flex align-items-center mb-3" key={`l2-${i}`}>
                                <div className="personalInfo-label me-3" />
                                <div className="personalInfo-input flex-grow-1" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
