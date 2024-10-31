import React from "react";
import { Col, Row, Table } from "react-bootstrap";
import { formatMGA } from "utils/NumberFormatter";

const RecapStepAddSupplier = ({ information, products }) => {
    return (
        <>
            <Row className="recap-step-add-supplier-container">
                <Col md={4}>
                    <p><strong>Name:</strong> {information.name}</p>
                    <p><strong>Location:</strong> {information.location}</p>
                    <p><strong>Contact:</strong></p>
                        <ul>
                            <li><strong>Téléphone:</strong> {information.phone}</li>
                            <li><strong>Facebook:</strong> {information.facebook_username}</li>
                        </ul>
                    <p><strong>Heure d'ouverture: </strong> {information.opening_time}</p>
                </Col>
                <Col md={8}>
                    <Table striped bordered className="product-table">
                        <thead>
                            <tr>
                                <th className="name">Produit</th>
                                <th className="description">Description</th>
                                <th className="unit_price">Prix (Ar)</th>
                                <th className="notices">Avis</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 && <tr><td colSpan={5} style={{textAlign: 'center'}}>Aucun produit ajouté</td></tr>}
                            {products.map((product, index)=> 
                            <tr key={index}>
                                <td className="name">{product.name}</td>
                                <td className="description">
                                    <div
                                        dangerouslySetInnerHTML={{__html: product.description}}
                                    />
                                </td>
                                <td className="unit_price">{formatMGA(product.unit_price)}</td>
                                <td className="notices">
                                    <ul>
                                        {product.notices.map((notice, index) => <li key={index}>{notice}</li>)}
                                    </ul>
                                </td>
                            </tr>
                            )}
                        </tbody>
                    </Table>
                </Col>
            </Row>
        </>
    )
}

export default RecapStepAddSupplier;