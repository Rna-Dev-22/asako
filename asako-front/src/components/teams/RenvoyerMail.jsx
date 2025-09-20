import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { useParams } from "react-router-dom";
import notifyService from "services/notifyService";

const RenvoyerMail = ({ member, loadData }) => {
  const { projectId } = useParams();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleResend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await teamService.resendMemberEmail(member.id, projectId);
      notifyService.success(
        <div>
          Email de <strong>{member.first_name} {member.last_name}</strong> renvoyé avec succès.
        </div>
      );
      handleClose();
      loadData();
    } catch (error) {
      notifyService.error(
        <div>Une erreur est survenue lors de l'envoi de l'email.</div>
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button className="asako-btn-icon asako-btn-info ms-2" onClick={handleShow}>
        <i className="bi bi-envelope-fill"></i>
      </button>

      <Modal show={show} centered dialogClassName="asako__modal resend-email__modal">
        <Modal.Header className="header">
          <Modal.Title>
            <h4>Renvoyer l'email</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>
        <Modal.Body>
          <p>Êtes-vous sûr de vouloir renvoyer l'email à <strong>{member.first_name} {member.last_name}</strong> ?</p>
        </Modal.Body>
        <Modal.Footer>
          <button className="asako-btn asako-btn-warning" onClick={handleResend} disabled={loading}>
            Renvoyer {loading && <Spinner size="sm" />}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default React.memo(RenvoyerMail);
