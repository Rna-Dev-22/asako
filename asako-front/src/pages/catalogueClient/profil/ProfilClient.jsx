import React, { useEffect, useState } from "react";
import { Button, Tabs, Tab, Card } from "react-bootstrap";
import PersonnalInfo from "./PersonnalInfo";
import "../../../assets/styles/components/_profilClient.scss"
import CommandeHistorique from "./commandeCustom/CommandeHistoriqueCustom";
import CommandeStatistiques from "./commandeCustom/CommandeStatistiqueCustom";

export default function ProfilClient({ profilData, handleLogout, isLoadingProfil, setIsLoadingProfil }) {

    return (
        <div className="mx-3 mt-3" >
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="m-0">Espace personnelle : <span className="titre-catalogue-profil" >{profilData.last_name} {profilData.first_name}</span> </h1>
                <Button
                    className="asako-btn asako-btn-primary d-flex align-items-center justify-content-center btn-connexion"
                    onClick={handleLogout}
                >
                    <i className="bi bi-person me-2" />
                    <span>Deconnexion</span>
                </Button>
            </div>
            <PersonnalInfo
                isLoadingProfil={isLoadingProfil}
                setIsLoadingProfil={setIsLoadingProfil}
            />

            <div className="client-details-container">
                <Tabs defaultActiveKey="history" id="profil-tabs" className="bg-white">
                    <Tab eventKey="history" title="Historique de Commandes">
                        <Card>
                            <Card.Body>
                                <CommandeHistorique 
                                    profilData={profilData}
                                />
                            </Card.Body>
                        </Card>
                    </Tab>

                    <Tab eventKey="stats" title="Statistiques">
                        <Card>
                            <Card.Body>
                                <CommandeStatistiques
                                    profilData={profilData}
                                />
                            </Card.Body>
                        </Card>
                    </Tab>
                </Tabs>
            </div>

        </div>
    )
}