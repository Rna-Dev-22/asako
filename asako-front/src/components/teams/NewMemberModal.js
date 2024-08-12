import FormText from "components/FormText";
import React, { useState } from "react";
import { Col, Form, Modal, Row } from "react-bootstrap";

const NewMemberModal = () => {
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);

    // Les informations controllées du formulaire
    const [formData, setFormData] = useState({
        name: "",
        poste: "",
        contact: {
            phone: "",
            mail: "",
            facebook_link: "",
            facebook_username: ""
        }
    });

    // Les erreurs de validation du formulaire
    const [errors, setErrors] = useState({});

    // Changer la valeur d'une input
    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    // Montrer le modal
    const handleShow = () => setShow(true);

    // Fermer le modal
    const handleClose = () => setShow(false);

    // Submitter le formulaire
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(formData);
    }

    // Affiche l'erreur du field désigné
    const showError = (field) => {
        if (errors[field] && errors[field].length > 0) {
          return errors[field][0]; 
        }
        return null;
    };


    return (
        <>
            <button 
            className="asako-btn asako-btn-primary mb-4"
            onClick={handleShow}
            >Ajouter un nouveau membre</button>
        
            <Modal show={show} centered dialogClassName="asako__modal new-member__modal" size={"xl"}>
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Ajouter un nouveau membre</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="form">
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={12} className="mb-3">
                                <FormText
                                name={"name"}
                                label={"Nom"}
                                classIcon={"bi bi-person-fill"}
                                placeholder={"Nom"}
                                value={formData.name}
                                handleChange={handleInputChange}
                                error={showError("name")}
                                />
                            </Col>

                            <Col md={12} className="mb-3">
                                <FormText
                                name={"poste"}
                                label={"Poste"}
                                classIcon={"bi bi-person-badge"}
                                placeholder={"Poste"}
                                value={formData.poste}
                                handleChange={handleInputChange}
                                error={showError("poste")}
                                />
                            </Col>

                            
                            <Col md={6} className="mb-3">
                                <FormText
                                name={"contact.phone"}
                                label={"Téléphone"}
                                classIcon={"bi bi-phone-fill"}
                                placeholder={"Téléphone"}
                                value={formData.phone}
                                handleChange={handleInputChange}
                                error={showError("contact.phone")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                name={"contact.mail"}
                                label={"Addresse éléctronique"}
                                classIcon={"bi bi-envelope-fill"}
                                placeholder={"Addresse éléctronique"}
                                value={formData.mail}
                                handleChange={handleInputChange}
                                error={showError("contact.mail")}
                                />
                            </Col>

                            <Col md={6} className="mb-3">
                                <FormText
                                name={"contact.faceboook_username"}
                                label={"Nom d'utilisateur facebook"}
                                classIcon={"bi bi-facebook"}
                                placeholder={"Nom d'utilisateur facebook"}
                                value={formData.facebook_username}
                                handleChange={handleInputChange}
                                error={showError("contact.facebook_username")}
                                />
                            </Col>
                            
                            <Col md={6} className="mb-3">
                                <FormText
                                name={"contact.faceboook_link"}
                                label={"Lien du compte facebook"}
                                classIcon={"bi bi-hash"}
                                placeholder={"Lien du compte facebook"}
                                value={formData.facebook_link}
                                handleChange={handleInputChange}
                                error={showError("contact.facebook_link")}
                                />
                            </Col>

                        </Row>

                        <button className="asako-btn asako-btn-primary w-50">Enregistrer</button>
                    </Form>
                </Modal.Body>
            </Modal>
        </>
    )
}
export default NewMemberModal;