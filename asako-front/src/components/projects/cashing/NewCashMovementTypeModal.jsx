import React, { useState } from "react";
import { Form, Modal } from "react-bootstrap";
import CashMovementTypeForm from "./CashMovementTypeForm.jsx";
import cashMovementTypeService from "services/cashMovementTypeService";
import { formatCashMovementTypeForm } from "utils/FormFormatter";
import { useParams} from "react-router-dom";

const NewCashMovementTypeModal = ({loadData}) => {
    const { projectId } = useParams();
    const [formData, setFormData] = useState({
        name: "",
        movement: "",
    });
    const [errors, setErrors] = useState({});

    const [show, setShow] = useState();

    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    const initValue = () => {
        setFormData({
            name: "",
            movement: ""
        });
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        cashMovementTypeService.saveNewCashMovementType(formatCashMovementTypeForm(formData), projectId)
        .then(() => {
            loadData();
            initValue();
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
            
                <i className="bi bi-plus-lg"></i>
            </button>

            <Modal show={show} centered dialogClassName="asako__modal">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className="header">
                        <Modal.Title>Ajout d'un nouveau mouvement de caisse</Modal.Title>
                        <i className="bi bi-x-lg" onClick={handleClose}></i>
                    </Modal.Header>
                    <Modal.Body>
                        <CashMovementTypeForm formData={formData} setFormData={setFormData} errors={errors}/>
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
export default NewCashMovementTypeModal;