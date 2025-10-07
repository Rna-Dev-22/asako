import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { useParams } from "react-router-dom";
import notifyService from "services/notifyService";

const RemoveMemberModal = ({ member, loadData }) => {
    const { projectId } = useParams();    
    // State pour montrer ou non le modal
    const [show, setShow] = useState(false);
    const [loadDelete, setLoadDelete] = useState(false);

    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoadDelete(true);
        teamService.deleteMember(member.id, projectId)
            .then(result => {
                notifyService.success(
                    <div>
                         <strong>{member.first_name} {member.last_name}</strong> a été retiré du projet.
                    </div>
                );
                handleClose();
                loadData();
            })
            .catch(error => {
                notifyService.error(
                    <div>
                        Une erreur est survenue lors de la suppression.
                    </div>
                );
                console.error(error);
            })
            .finally(() => setLoadDelete(false));
    }

    return (
        <>
        <button
            className="asako-btn-icon asako-btn-danger"
            onClick={handleShow}
            >
            <span className="asako-btn-label">Supprimer </span><i className="bi bi-trash-fill"></i>
            </button>

            <Modal show={show} centered dialogClassName="asako__modal delete-member__modal">
                <Modal.Header className="header">
                    <Modal.Title>
                        <h4>Retirer un membre</h4>
                    </Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="delete-body">
                    <p>Êtes-vous sûr de vouloir enlever <span>{member.first_name}</span> du projet ?</p>
                </Modal.Body>
                <Modal.Footer>
                    <button
                        onClick={handleSubmit}
                        className="asako-btn asako-btn-danger"
                        disabled={loadDelete}
                    >
                        Enlever {loadDelete && <Spinner size="sm" />}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default RemoveMemberModal;
