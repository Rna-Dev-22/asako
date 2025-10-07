import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import { getStudentFullName } from "services/teamService";

const RemoveStudentModal = ({ projectId, student, onDelete, show, setShow }) => {
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (!loading) setShow(false);
  };

  const handleConfirm = async () => {
    if (student && projectId) {
      setLoading(true);
      try {
        await onDelete(projectId, student.id);
        handleClose();
      } catch (error) {
        console.error("Erreur suppression:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Modal className="asako__modal" show={show} centered onHide={handleClose}>
      <Modal.Header className="header">
        <h4>Suppression d’apprenant</h4>
        <i
          className="bi bi-x-lg asako-btn-close"
          onClick={handleClose}
          style={{ cursor: loading ? "not-allowed" : "pointer" }}
        ></i>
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
        <button
          className="asako-btn asako-btn-secondary"
          onClick={handleClose}
          disabled={loading}
        >
          Annuler
        </button>
        <button
          className="asako-btn asako-btn-danger"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? (
            <>
              Suppression... <Spinner size="sm" />
            </>
          ) : (
            "Supprimer"
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default RemoveStudentModal;
