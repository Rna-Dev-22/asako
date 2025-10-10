import React from "react";
import { Modal, Button } from "react-bootstrap";

const FacebookPageModal = ({ show, onHide, pageInfo }) => {
  if (!pageInfo) return null;

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>📘 Infos de la page Facebook</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p><strong>Nom :</strong> {pageInfo.name}</p>
        <p><strong>Catégorie :</strong> {pageInfo.category}</p>
        <p><strong>Fans :</strong> {pageInfo.fan_count}</p>
        <p><strong>Description :</strong> {pageInfo.about || "Aucune description"}</p>
        <p>
          <strong>Lien :</strong>{" "}
          <a href={pageInfo.link} target="_blank" rel="noreferrer">{pageInfo.link}</a>
        </p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Fermer</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default FacebookPageModal;
