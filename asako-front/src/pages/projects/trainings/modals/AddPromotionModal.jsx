import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";

const AddPromotionModal = ({ show, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [prix, setPrix] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await onSave(name, date, prix ? parseInt(prix) : null);
    setSaving(false);
    setName("");
    setDate("");
    setPrix("");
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
        <label className="form-label">Rentrée</label>
        <input
          type="date"
          className="form-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <label className="form-label">Prix (Ar)</label>
        <input
            type="number"
            className="form-control"
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            placeholder="Ex : 1390000"
            min="0"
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
