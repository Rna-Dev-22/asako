
import React, { useState, useEffect } from 'react'; 
import { Modal, Button, Form, Spinner } from 'react-bootstrap';

const EditPromotionModal = ({ show, onClose, promotion, onSave, isSaving }) => {
  const [name, setName] = useState('');
  const [rentree, setRentree] = useState('');
  useEffect(() => {
    if (promotion) {
      console.log("promotion:", promotion);
      setName(promotion.nom || '');
      setRentree(promotion.rentree ? promotion.rentree.split('T')[0] : '');
    }
  }, [promotion]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(promotion.id, name.trim(), rentree);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal" size="md" >
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Modifier : {promotion?.nom}</strong>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>    
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group controlId="editPromotionName">
            <Form.Label>Nouveau nom de la promotion</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
              autoFocus
              required
            />
            <Form.Label>Rentrée</Form.Label>
            <Form.Control
              type="date"
              value={rentree}
              onChange={(e) => setRentree(e.target.value)}
              disabled={isSaving}
              required
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <button className="asako-btn asako-btn-secondary" onClick={onClose} type="button">
              Annuler
          </button>
          <button 
            className="asako-btn asako-btn-primary"
            type="submit" 
            disabled={ isSaving }
          >
            {isSaving ? (
              <>
                Enregistrement <Spinner size="sm" className="ms-2" />
              </>
            ) : (
              'Enregistrer'
            )}
          </button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditPromotionModal;