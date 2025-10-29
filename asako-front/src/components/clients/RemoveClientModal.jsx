import React, { useState, useEffect, useRef } from "react";
import { Modal, Spinner } from "react-bootstrap";
import clientsService from "services/clientsService";
import { useParams } from "react-router-dom";
import notifyService from "services/notifyService";

const RemoveClientModal = ({ client, loadData }) => {
    const { projectId } = useParams();
    const [show, setShow] = useState(false);
    const [loadDelete, setLoadDelete] = useState(false);

    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false; 
        };
    }, []);

    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoadDelete(true);

        clientsService
            .deleteClient(client.id, projectId)
            .then(() => {
                if (!isMounted.current) return; 
                notifyService.success(
                    <div>
                        <strong>{client.nom}</strong> a été supprimé(e).
                    </div>
                );
                handleClose();
                loadData && loadData();
            })
            .catch((error) => {
                if (!isMounted.current) return;
                notifyService.error(
                    <div>
                        Une erreur est survenue lors de la suppression.
                    </div>
                );
                console.error(error);
            })
            .finally(() => {
                if (isMounted.current) setLoadDelete(false);
            });
    };

    return (
        <>
            <button
                className="asako-btn-icon asako-btn-danger"
                onClick={handleShow}
            >
                <i className="bi bi-trash-fill"></i>
            </button>

            <Modal
                show={show}
                centered
                dialogClassName="asako__modal delete-client__modal"
            >
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Supprimer un client</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="delete-body">
                    <p>
                        Êtes-vous sûr de vouloir supprimer{" "}
                        <span>{client.nom}</span> ?
                    </p>
                </Modal.Body>
                <Modal.Footer>
                    <button
                        onClick={handleSubmit}
                        className="asako-btn asako-btn-danger"
                        disabled={loadDelete}
                    >
                        Supprimer {loadDelete && <Spinner size="sm" />}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default RemoveClientModal;
