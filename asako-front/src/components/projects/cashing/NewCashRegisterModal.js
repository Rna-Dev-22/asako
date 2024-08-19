import React, { useState } from "react";
import { Form, Modal } from "react-bootstrap";
import CashRegisterForm from "./CashRegisterForm";
import cashRegisterService from "services/cashRegisterService";
import { formatCashRegisterForm } from "utils/FormFormatter";
import { useParams} from "react-router-dom";

const NewCashRegisterModal = ({loadData}) => {
    const { projectId } = useParams();
    const [formData, setFormData] = useState({
        name: ""
    });

    const [show, setShow] = useState();

    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    const handleSubmit = (event) => {
        event.preventDefault();
        cashRegisterService.saveNewCaisse(formatCashRegisterForm(formData), projectId)
        .then(() => {
            loadData();
            handleClose();
        })
        .catch(error => console.error(error));
    }

    return (
        <>
            <button 
            className="asako-btn-icon asako-btn-primary"
            onClick={handleShow}
            >
            
                <i className="bi bi-plus-lg"></i>
            </button>

            <Modal show={show} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="header">
                        <Modal.Title>Ajout de caisse</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>
                    <Modal.Body>
                        <CashRegisterForm formData={formData} setFormData={setFormData}/>
                    </Modal.Body>
                    <Modal.Footer>
                        <button className="asako-btn asako-btn-primary">
                            Ajouter
                        </button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    )
}
export default NewCashRegisterModal;