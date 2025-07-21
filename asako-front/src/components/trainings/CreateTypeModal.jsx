import React, { useState } from "react";
import { Modal } from "react-bootstrap";

const CreateTypeModal = ({ show, setShow, onSave }) => {
  const [value, setValue] = useState("");

  const handleClose = () => {
    setValue("");
    setShow(false);
  };

  const handleSubmit = () => {
    if (!value.trim()) return;
    onSave(value.trim());
    handleClose();
  };

  return (
    <Modal className="asako__modal" show={show} onHide={handleClose} centered>
      <Modal.Header className="header">
        <h4>Ajouter un type de formation</h4>
        <i className="bi bi-x-lg" onClick={handleClose}></i>
      </Modal.Header>
      <Modal.Body className="body">
        <input
          type="text"
          className="form-control"
          placeholder="Nom du type"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Modal.Body>
      <Modal.Footer className="footer">
        <button className="asako-btn asako-btn-secondary" onClick={handleClose}>Annuler</button>
        <button className="asako-btn asako-btn-primary" onClick={handleSubmit}>Ajouter</button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateTypeModal;
