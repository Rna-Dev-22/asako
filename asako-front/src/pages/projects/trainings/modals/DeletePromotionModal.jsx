import React from 'react';
import { Modal, Spinner } from 'react-bootstrap';

const DeletePromotionModal = ({ show, onClose, promotion, onDeleteConfirm, isDeleting }) => {
  return (
    <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal" size="md" >    
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Confirmer la suppression</strong>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body>
        Êtes-vous sûr de vouloir supprimer la promotion : 
        <strong> {promotion?.nom}</strong> ? 
        (Suppression logique)
      </Modal.Body>
      
      <Modal.Footer>
        <button className="asako-btn asako-btn-secondary" onClick={onClose} type="button" disabled={isDeleting}>
          Annuler
        </button>
        <button 
          className="asako-btn asako-btn-danger" 
          onClick={onDeleteConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? (
            <>Suppression en cours <Spinner size="sm" className="ms-2" /></>
          ) : (
            'Supprimer'
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default DeletePromotionModal;