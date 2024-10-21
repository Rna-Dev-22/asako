import React from "react";
import { Card } from "react-bootstrap";

const ClientItem = () => {
    return (
        <Card className="client-item">
            <Card.Header>

                <Card.Title>
                    [[ClientName]]
                </Card.Title>
            </Card.Header>
            <Card.Body>
            </Card.Body>
        </Card>
    );
}
export default ClientItem;