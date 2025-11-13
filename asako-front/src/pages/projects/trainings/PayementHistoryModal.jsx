import React, { useState } from "react";
import { Button, Modal, Table, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import { toast } from "react-toastify";

const formatCurrency = (amount) => {
  if (amount == null) return 'N/A';
  return new Intl.NumberFormat('fr-MG', {
    style: 'currency',
    currency: 'MGA',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const PaymentHistoryModal = ({ student, training, projectId }) => {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);

  const handleOpen = async () => {
    setShow(true);
    setLoading(true);
    try {
      const res = await teamService.getPaymentHistory(student.id, training.id, projectId);
      setPayments(res);
    } catch (error) {
      toast.error("Erreur lors du chargement de l'historique de paiement.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShow(false);
    setPayments([]);
  };

  return (
    <>
      <Button variant="outline-primary" size="sm" onClick={handleOpen}>
        Voir historique paiement
      </Button>

      <Modal show={show} centered dialogClassName="asako__modal" size="xl">
        <Modal.Header className="header">
          <Modal.Title>
           <h4> Historique de paiement — {student.last_name} {student.first_name}</h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose}></i>
        </Modal.Header>

        <Modal.Body>
          {loading ? (
            <div className="text-center py-3">
              <Spinner animation="border" />
            </div>
          ) : payments.length > 0 ? (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Montant Payé</th>
                  <th>Méthode</th>
                  <th>Date du Paiement</th>
                  <th>Enregistré par</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="text-end"><strong>{formatCurrency(p.amount)}</strong></td> 
                    <td>{p.payment_method || 'Non Spécifié'}</td> 
                    <td>{formatDate(p.payment_date)}</td>
                    <td>
                      {p.user_name || `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim() || 'Non renseigné'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p className="text-center text-muted m-0">
              Aucun paiement enregistré pour cet apprenant.
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
            <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
                Fermer
            </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PaymentHistoryModal;