import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import projectService from "services/projectService";
import { toast } from "react-toastify";
import '../../../assets/css/admin/project.scss';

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
                toast.success(`Le projet "${data.name}" a été supprimé avec succès`);
                handleClose();
                setTimeout(() => {
                    window.location.href = `/projects/choose`;
                }, 1500);
            })
            .catch(error => {
                console.error(error);
                toast.error("Erreur lors de la suppression ❌");
            })
            .finally(() => setLoading(false));
    };

    return (
        <>
            <div className="col-12">
                <button
                    className="asako-btn-param asako-btn-danger w-100"
                    onClick={handleShow}
                    type="submit"
                    disabled={loading}
                >
                    <strong>Supprimer le projet {data.name}</strong>
                </button>
            </div>

            <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal">
                <Modal.Header className="header">
                    <Modal.Title>{data.name}</Modal.Title>
                    <i className="bi bi-x-lg" onClick={handleClose}></i>
                </Modal.Header>
                <Modal.Body className="project__modal--body">
                    Le projet <span>{data.name}</span> va être supprimé de manière définitive ?
                </Modal.Body>
                <Modal.Footer>
                    <button className="asako-btn asako-btn-secondary" onClick={handleClose}>Fermer</button>
                    <button
                        className="asako-btn asako-btn-danger"
                        onClick={handleDelete}
                        type="submit"
                        disabled={loading}
                    >
                        Supprimer {loading && <Spinner size="sm" />}
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default DeleteProjectById;
