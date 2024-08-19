import React, { useState } from "react";

import { Card, Container, Tabs, Tab } from 'react-bootstrap';

import CashRegisterCRUD from "components/projects/cashing/CashRegisterCRUD";

const CashMovementParameterPage = () => {
    const [key, setKey] = useState('home');

    return (
        <Container>
            <Card>
                <Card.Body>
                    <Tabs id="controlled-tab-example" activeKey={key} onSelect={(k) => setKey(k)} className="mb-3">
                        <Tab eventKey="home" title="Home">
                            <h2>Home Tab</h2>
                            <p>Content for the Home tab.</p>
                        </Tab>
                        <Tab eventKey="cash-register" title="Caisses">
                            <CashRegisterCRUD />
                        </Tab>
                        <Tab eventKey="cash-movement-type" title="Types de mouvement de caisse">
                            <h2>Contact Tab</h2>
                            <p>Content for the Contact tab.</p>
                        </Tab>
                    </Tabs>
                </Card.Body>
            </Card>
        </Container>
    );

}
export default CashMovementParameterPage;