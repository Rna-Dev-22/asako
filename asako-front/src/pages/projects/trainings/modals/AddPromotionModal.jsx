import React, { useState } from "react";
import { Modal, Spinner } from "react-bootstrap";
import FormRequired from "components/FormRequired";

const AddPromotionModal = ({ show, onClose, onSave }) => {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [prix, setPrix] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    const validationErrors = {};
    if (!name.trim()) validationErrors.name = "Le nom de la promotion est obligatoire";
    if (!prix || parseInt(prix) <= 0) validationErrors.prix = "Le prix est obligatoire";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    await onSave(name, date, parseInt(prix));
    setSaving(false);
    setName("");
    setDate("");
    setPrix("");
  };

  const handleNameChange = (e) => {
    setName(e.target.value);
    if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
  };

  const handlePrixChange = (e) => {
    setPrix(e.target.value);
    if (errors.prix) setErrors(prev => ({ ...prev, prix: undefined }));
  };

  const handleClose = () => {
    setName("");
    setDate("");
    setPrix("");
    setErrors({});
    onClose();
  };

  return (
    <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal" size="md" >    
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Ajouter une promotion</strong>
        </div>
        <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body>
        <label className="form-label">
          Nom de la promotion <FormRequired />
        </label>
        <input
          type="text"
          className={`form-control ${errors.name ? 'is-invalid' : ''}`}
          value={name}
          onChange={handleNameChange}
          placeholder="Ex : Développement Web - Promo 2025"
        />
        {errors.name && (
          <div className="danger-color small mt-1">{errors.name}</div>
        )}

        <label className="form-label mt-2">Rentrée</label>
        <input
          type="date"
          className="form-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <label className="form-label mt-2">
          Prix (Ar) <FormRequired />
        </label>
        <input
          type="number"
          className={`form-control ${errors.prix ? 'is-invalid' : ''}`}
          value={prix}
          onChange={handlePrixChange}
          placeholder="Prix"
          min="0"
        />
        {errors.prix && (
          <div className="danger-color small mt-1">{errors.prix}</div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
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