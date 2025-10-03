import React from "react";
import { Card, Col, Row } from "react-bootstrap";

const ClientLoader = () => {
  return (
    <Card className="client-card-loader mb-4">
      <Card.Body className="body">
        <Row className="client-information mb-3">
          <Col md={3}>
            <div className="client-image">
              <i className="bi bi-person"></i>
            </div>
          </Col>
          <Col md={9}>
            <div className="client-name">
              <div className="name"></div>
              <div className="email"></div>
            </div>
          </Col>
        </Row>
        <hr />
        <div className="other-info">
          <div className="phone"></div>
          <div className="address"></div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ClientLoader;
