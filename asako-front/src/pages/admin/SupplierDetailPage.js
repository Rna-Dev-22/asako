import React, { useCallback, useEffect, useState } from "react";
import { Card, Col, Container, Row, Table } from "react-bootstrap";

import {useParams} from "react-router-dom";
import supplierService from "services/supplierService";
import "../../assets/css/admin/supplier-detail-page.scss";
import ModifySupplierModal from "components/admin/ModifySupplierModal";
import AddSupplierProductModal from "components/admin/AddSupplierProductModal";
import UpdateSupplierProductModal from "components/admin/UpdateSupplierProductModal";
import DeleteSupplierProductModal from "components/admin/DeleteSupplierProductModal";

const SupplierDetailPage = () => {
    const { id } = useParams();
    const [productShowed, setProductShowed] = useState(0);
    const [supplier, setSupplier] = useState({
        id: 0,
        name: "",
        contact: {phone: "", facebook_username: "", facebook_link: ""},
        products: []
    });

    const loadData = useCallback(() => {
        supplierService.getSupplierById(id)
            .then(result => setSupplier(result));
    }, [id]);

    useEffect(() => {
        loadData();
    }, [id, loadData]);

    const showProduct=(index)=>{
        if (index === productShowed) {
            setProductShowed(0);
        } else {
            setProductShowed(index);
        }
    }

    return (
        <>
            <Container>
                <Card>
                    <Card.Body className="supplier-detail__card-title">
                        <Card.Title>
                            <h1>{supplier.name}</h1>
                        </Card.Title>
                    </Card.Body>
                </Card>
                <Row className="mt-4">
                    <Col md={5} className="md-4">
                        <Card>
                            <Card.Header>
                                <Card.Title>
                                    <Row>
                                        <Col md={10}>
                                            <h4>Information du fournisseur</h4>
                                        </Col>
                                        <Col md={2}>
                                            <ModifySupplierModal data={supplier} loadData={loadData} id={id}/>
                                        </Col>
                                    </Row>
                                </Card.Title>
                            </Card.Header>
                            <Card.Body>
                                <p> <strong>Location:</strong> <span>{supplier.location}</span></p>
                                <p> <strong>Contact:</strong> </p>
                                <ul>
                                    <li><strong>Phone: </strong> <span>{supplier.contact.phone}</span></li>
                                    <li><strong>Profil Facebook: </strong><a href={supplier.contact.facebook_link} target="_blank" rel="noopener noreferrer">{supplier.contact.facebook_username}</a></li>
                                </ul>
                                <p> <strong>Heure d'ouverture:</strong> <span>{supplier.opening_time}</span> </p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={7}>
                        <Card className="supplier__product-card">
                            <Card.Header>
                                <Card.Title>
                                    <Row>

                                        <Col md={10}>
                                            <h4>Produit & Service</h4>
                                        </Col>
                                        <Col md={2}>
                                            <AddSupplierProductModal loadData={loadData} id={id}/>
                                        </Col>
                                    </Row>
                                </Card.Title>
                            </Card.Header>
                            <Card.Body className="body">
                                <Table striped bordered hover className="supplier__product-table"> 
                                    <thead>
                                        <tr>
                                            <th>Produit</th>
                                            <th>Description</th>
                                            <th>Avis</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {supplier.products.map(product =>
                                        <>
                                        {productShowed === product.id ? 
                                        <tr key={product.id} onClick={()=>showProduct(product.id)}>
                                            <td colSpan={4}>
                                                <p><strong>Produit: </strong>{product.name}</p>
                                                <p><strong>Description: </strong>{product.description}</p>
                                                <p><strong>Avis:</strong>
                                                    <ul>
                                                        {product.notices.map((notice, index) => <li key={index}>{notice}</li>)}
                                                    </ul>
                                                </p>
                                            </td>
                                        </tr> 
                                        : 
                                        <tr key={product.id} onClick={()=>showProduct(product.id)}>
                                            <td className="name">{product.name}</td>
                                            <td className="description">{product.description}</td>
                                            <td className="notice">{product.notices.length > 0 ? product.notices[0] : 'Aucun Avis'}</td>
                                            <td className="action">
                                                <div className="asako-btn-group">
                                                    <UpdateSupplierProductModal
                                                    oldData={product}
                                                    supplier_id={supplier.id}
                                                    loadData={loadData}
                                                    />
                                                    <DeleteSupplierProductModal
                                                    product={product}
                                                    supplier={supplier}
                                                    loadData={loadData}
                                                    />
                                                </div>
                                            </td>
                                        </tr> 
                                        }
                                        </>
                                        )}
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </>
    )
}

export default SupplierDetailPage;