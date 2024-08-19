import FormText from "components/FormText";
import React, { useState } from "react";      
import { Card, Col, Container, Form, Row, Table } from "react-bootstrap";

const CashRegisterCRUD = () => {
    const [formData, setFormData] = useState({
        name: "",
        movement: "",
    });

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    return (
        <>
            <Container>
                <h1>CRUD de caisse</h1>
                <Table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Nom</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>1</td>
                            <td>Caisse Tana</td>
                            <td>
                                <button className="asako-btn-icon asako-btn-primary">
                                    <i className="bi bi-pencil-fill"></i>
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </Table>

            </Container>
        </>
    );
}
export default CashRegisterCRUD;