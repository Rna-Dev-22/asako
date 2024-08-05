import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";

const AddProjectModal = () => {
    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);


    return (
        <>

            <button className="btn btn-primary btn-icon-text mt-4" onClick={handleShow}>
                <i className="mdi mdi-file-check btn-icon-prepend"></i>
                Ajouter un projet
            </button>

            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Mon Modal</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                Ceci est un modal simple avec React Bootstrap.
                </Modal.Body>
                <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Fermer
                </Button>
                <Button variant="primary" onClick={handleClose}>
                    Sauvegarder les changements
                </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default AddProjectModal;