import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import projectService from "services/projectService";

const DeleteProjectById = ({ data }) => {
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const handleDelete = async () => {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 2000));
        projectService.deleteProject(data.id)
            .then(() => {
                handleClose();
                window.location.href = `/projects/choose`;
                //comment ajouter ici une notification qui dit le projet nom du projet est supprimer un peu comme une snack bar au dessus
            })
            .catch(error => console.error(error))
            .finally(() => setLoading(false));
    };
    return (
        <>
            <div className="col-12">
                <button className="btn btn-danger w-100" onClick={handleShow}><strong>supprimer le projet {data.name}</strong></button>
            </div>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Modal.Header className="header">
                    <Modal.Title> {data.name} </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="project__modal--body">
                    Le projet <span> {data.name} </span> va ếtre supprimé de manière définitive?
                </Modal.Body>
                <Modal.Footer>
                    <button className="asako-btn asako-btn-secondary" onClick={handleClose}>Fermer</button>
                    <button className="asako-btn asako-btn-danger" onClick={handleDelete} type="submit" disabled={loading}>Supprimer {loading && <Spinner size="sm" />}</button>
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default DeleteProjectById;