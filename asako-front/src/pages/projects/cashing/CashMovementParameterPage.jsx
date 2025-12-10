import React, { useState } from "react";
import { Button, Card, Nav, Tab } from 'react-bootstrap';
import CashRegisterCRUD from "components/projects/cashing/CashRegisterCRUD.jsx";
import CashMovementTypeCRUD from "components/projects/cashing/CashMovementTypeCRUD.jsx";
import AllowedProfilesSettings from "components/projects/cashing/AllowedProfilesSettings.jsx";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import "../../../assets/css/projects/cashing/cash-movement-parameter-page.scss";
import "bootstrap-icons/font/bootstrap-icons.css";

const CashMovementParameterPage = () => {

    const [activeTab, setActiveTab] = useState('registers');
    return (
        <>
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header">
                        <h1>Paramétrages des mouvements</h1>
                    </div>
                </div>
            </div>
            <Link to={'flows'}>
                <Button className="mb-4">
                    <i className="bi bi-arrow-left-short"></i>
                    Mouvement de caisse
                </Button>
            </Link>

            <Card className="card">
                <Card.Body className="body">
                    <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                        <Nav variant="tabs" className="mb-4">
                            <Nav.Item>
                                <Nav.Link eventKey="registers">
                                    <i className="bi bi-cash-stack me-2"></i>
                                    Caisses
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="types">
                                    <i className="bi bi-tags me-2"></i>
                                    Types de mouvement
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="profiles">
                                    <i className="bi bi-people me-2"></i>
                                    Profils autorisés
                                </Nav.Link>
                            </Nav.Item>
                        </Nav>

                        <Tab.Content>
                            <Tab.Pane eventKey="registers">
                                <CashRegisterCRUD />
                            </Tab.Pane>
                            <Tab.Pane eventKey="types">
                                <CashMovementTypeCRUD />
                            </Tab.Pane>

                            <Tab.Pane eventKey="profiles">
                                <AllowedProfilesSettings/>
                            </Tab.Pane>
                        </Tab.Content>
                    </Tab.Container>
                </Card.Body>
            </Card>
        </>
    );

}
export default CashMovementParameterPage;