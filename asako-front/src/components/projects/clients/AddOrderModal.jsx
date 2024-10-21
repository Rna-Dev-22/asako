import React from "react";
import { Modal } from "react-bootstrap";
import OrderForm from "./OrderForm";

const AddOrderModal = ({show, close, added}) => {
    const handleAdd = async (formData) => {
        added(formData);
        close();
    }
    
    return (
        <Modal centered show={show} onHide={()=>close()} className="asako__modal" size="xl">
            <Modal.Header>
                <Modal.Title>
                    Nouvelle Commande
                </Modal.Title>
                <i className="bi bi-x-lg" onClick={() => close()}></i>
            </Modal.Header>
            <Modal.Body>
                <OrderForm submit={(formData) => handleAdd(formData)}/>
            </Modal.Body>
        </Modal>
    );
}
export default AddOrderModal;