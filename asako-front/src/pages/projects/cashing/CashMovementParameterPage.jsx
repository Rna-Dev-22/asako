import React from "react";
import { Button, Card, Col, Row } from 'react-bootstrap';
import CashRegisterCRUD from "components/projects/cashing/CashRegisterCRUD.jsx";
import CashMovementTypeCRUD from "components/projects/cashing/CashMovementTypeCRUD.jsx";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import "../../../assets/css/projects/cashing/cash-movement-parameter-page.scss";
import "bootstrap-icons/font/bootstrap-icons.css";

const CashMovementParameterPage = () => {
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
            <Row className="cash-movement-parameter">
                <Col xs={12} md={6} className="mb-4 mb-md-0">
                    <Card className="card">
                        <Card.Body className="body">
                            <CashRegisterCRUD />
                        </Card.Body>
                    </Card>
                </Col>
                <Col xs={12} md={6}>
                    <Card className="card">
                        <Card.Body className="body">
                            <CashMovementTypeCRUD />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );

}
export default CashMovementParameterPage;