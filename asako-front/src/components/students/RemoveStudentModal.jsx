import React from "react";
import { Modal } from "react-bootstrap";
import { getStudentFullName } from "services/teamService";

const RemoveStudentModal = ({ projectId, student, onDelete, show, setShow }) => {
  const handleClose = () => setShow(false);

  const handleConfirm = async () => {
    if (student && projectId) {
      await onDelete(projectId, student.id);
      handleClose();
    }
  };

  return (
    <Modal className="asako__modal" show={show} centered onHide={handleClose}>
      <Modal.Header className="header">
        <h4>Suppression d’apprenant</h4>
        <i className="bi bi-x-lg asako-btn-close" onClick={handleClose}></i>
      </Modal.Header>
      <Modal.Body className="body">
        <p>
          Vous êtes sur le point de supprimer l’apprenant&nbsp;
          <span className="danger-color bold">
            {student ? getStudentFullName(student) : ""}
          </span>
          .
        </p>
        <p className="danger-color bold">
          Cette action est irréversible !
        </p>
      </Modal.Body>
      <Modal.Footer className="footer">
        <button className="asako-btn asako-btn-secondary" onClick={handleClose}>
          Annuler
        </button>
        <button className="asako-btn asako-btn-danger" onClick={handleConfirm}>
          Supprimer
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default RemoveStudentModal;
