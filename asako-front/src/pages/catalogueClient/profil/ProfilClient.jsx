import React, { useEffect, useState } from "react";
import { Button, Tabs, Tab, Card } from "react-bootstrap";
import PersonnalInfo from "./PersonnalInfo";
import "../../../assets/styles/components/_profilClient.scss"
import CommandeHistorique from "./commandeCustom/CommandeHistoriqueCustom";
import CommandeStatistiques from "./commandeCustom/CommandeStatistiqueCustom";
import { useCatalogue } from "routes/CatalogueContext";
import { useHistory } from 'react-router-dom';

export default function ProfilClient({ profilData, handleLogout, isLoadingProfil, setIsLoadingProfil }) {
    const { catalogueGlobal, setCatalogueGlobal } = useCatalogue();
    const history = useHistory();

    const handelToCatalogue = () => {
        if (catalogueGlobal) {
            history.push(`/catalogue/${catalogueGlobal}`);
        } else {
            window.history.back();
        }
    };

    return (
        <div className="mx-3 mt-3" >
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="m-0">Espace personnelle : <span className="titre-catalogue-profil" >{profilData.last_name} {profilData.first_name}</span> </h1>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    {catalogueGlobal &&
                        (<Button
                        className="asako-btn asako-btn-primary d-flex align-items-center justify-content-between btn-connexion mx-1"
                        onClick={handelToCatalogue}
                        title="Voire catalogue"
                    >
                        <i className="bi bi-arrow-left back-icon mx-2" />
                        <span>Catalogue</span>
                    </Button>)
                    }
                    <Button
                        className="asako-btn asako-btn-primary d-flex align-items-center justify-content-between btn-connexion"
                        onClick={handleLogout}
                    >
                        <i className="bi bi-person me-2" />
                        <span>Deconnexion</span>
                    </Button>
                </div>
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