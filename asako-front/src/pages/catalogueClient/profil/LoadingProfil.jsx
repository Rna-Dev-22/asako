import React from "react";
import LoadingPersonalInfo from "./LaodingPersonnalInfo";
import CommandeHistoriqueSkeleton from "./commandeCustom/CommandeHistoriqueSkeleton";

export default function LaodingProfil() {

    return (
        <div className="mx-3 mt-3" >
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="m-0">Espace personnelle : </h1>
            </div>
            <LoadingPersonalInfo
            />

            <div className="client-details-container">
                <CommandeHistoriqueSkeleton
                />
            </div>

        </div>
    )
}