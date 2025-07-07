import React, { useState } from "react";
import { Form, Modal } from "react-bootstrap";
import CashRegisterForm from "./CashRegisterForm.jsx";
import cashRegisterService from "services/cashRegisterService";
import { formatCashRegisterForm } from "utils/FormFormatter";
import { useParams} from "react-router-dom";

const ModifyCashRegisterModal = ({loadData, cashRegister}) => {
    const { projectId } = useParams();
    const [formData, setFormData] = useState({
        name: cashRegister.name
    });
    const [errors, setErrors] = useState([]);

    const [show, setShow] = useState();

    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    const handleSubmit = (event) => {
        event.preventDefault();
        cashRegisterService.updateCashRegister(formatCashRegisterForm(formData), projectId, cashRegister.id)
        .then(() => {
            loadData();
            handleClose();
        })
        .catch(error => error.response.status === 422 ? setErrors(error.response.data.errors) : console.error(error));
    }

    return (
        <>
            <button 
            className="asako-btn-icon asako-btn-primary"
            onClick={handleShow}
            >
                <i className="bi bi-pencil-fill"></i>
            </button>

            <Modal show={show} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="header">
                        <Modal.Title>Modification de la caisse</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>
                    <Modal.Body>
                        <CashRegisterForm formData={formData} setFormData={setFormData} errors={errors}/>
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
export default ModifyCashRegisterModal;