import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";

const AddPromotionModal = ({ show, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await onSave(name);
    setSaving(false);
    setName("");
  };

  return (
    <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal" size="md" >    
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Ajouter une promotion</strong>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body>
        <label className="form-label">Nom de la promotion</label>
        <input
          type="text"
          className="form-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex : Développement Web - Promo 2025"
        />
      </Modal.Body>

      <Modal.Footer>
        <button className="asako-btn asako-btn-secondary" onClick={onClose} type="button">
          Annuler
        </button>
        <button className="asako-btn asako-btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              Enregistrement... <Spinner size="sm" className="ms-2" />
            </>
          ) : (
            "Enregistrer"
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default AddPromotionModal;
