import React, { useState, useEffect, useRef } from "react";
import { Modal, Spinner } from "react-bootstrap";
import invoiceService from "services/invoiceService";
import { useParams } from "react-router-dom";
import notifyService from "services/notifyService";

const RemoveInvoiceModal = ({ invoice, onDeleted, children }) => {
  const { projectId } = useParams();
  const [show, setShow] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    setLoadingDelete(true);

    try {
      await invoiceService.deleteInvoice(projectId, invoice.id);
      if (!isMounted.current) return;

      notifyService.success(
        <div>
          La facture <strong>#{invoice.reference}</strong> a été supprimée avec succès.
        </div>
      );

      handleClose();
      onDeleted && onDeleted();
    } catch (error) {
      if (!isMounted.current) return;
      console.error("Erreur lors de la suppression :", error);
      notifyService.error("Une erreur est survenue lors de la suppression.");
    } finally {
      if (isMounted.current) setLoadingDelete(false);
    }
  };

  return (
    <>
      {/* Le bouton déclencheur peut être personnalisé via children */}
      <span onClick={handleShow} style={{ display: "inline-block" }}>
        {children}
      </span>

      <Modal
        show={show}
        centered
        dialogClassName="asako__modal delete-invoice__modal"
      >
        <Modal.Header className="header">
          <Modal.Title>
            <h4>Supprimer une facture</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>

        <Modal.Body className="delete-body">
          <p>
            Êtes-vous sûr de vouloir supprimer la facture{" "}
            <span>#{invoice.reference}</span> ?
          </p>
        </Modal.Body>

        <Modal.Footer>
          <button
            onClick={handleDelete}
            className="asako-btn asako-btn-danger"
            disabled={loadingDelete}
          >
            Supprimer {loadingDelete && <Spinner size="sm" />}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RemoveInvoiceModal;
