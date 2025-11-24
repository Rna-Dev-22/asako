import React, { useState } from "react";
import { Button, Modal, Table, Spinner } from "react-bootstrap";
import paymentService from "services/paymentService";
import { toast } from "react-toastify";

const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const formatTime = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (amount) => {
  if (amount == null) return 'N/A';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const PaymentHistoryModal = ({ student, training }) => {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);

  const handleOpen = async () => {
    setShow(true);
    setLoading(true);

    try {
      const res = await paymentService.getPaymentHistory(student.id, training.id);

      setPayments(Array.isArray(res.payments) ? res.payments : []);
    } catch (error) {
      toast.error("Erreur lors du chargement de l'historique de paiement.");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShow(false);
    setPayments([]);
  };

  const sortedPayments = [...payments].sort(
    (a, b) => new Date(b.payment_date) - new Date(a.payment_date)
  );

  return (
    <>
      <Button
        size="sm"
        onClick={handleOpen}
        className="asako-btn asako-btn-primary btn-history d-flex align-items-center justify-content-center"
        title="Voir l'historique des paiements"
      >
        <i className="bi bi-clock-history icon-history"></i>
      </Button>

      <Modal show={show} centered dialogClassName="asako__modal" size="lg">
        <Modal.Header className="header">
          <Modal.Title>
            <h4>
              Historique des paiements — {student.last_name} {student.first_name}
            </h4>
          </Modal.Title>
          <i className="bi bi-x-lg" onClick={handleClose} style={{ cursor: "pointer" }}></i>
        </Modal.Header>

        <Modal.Body>
          {loading ? (
            <div className="text-center py-3">
              <Spinner animation="border" />
            </div>
          ) : (
            <Table bordered striped responsive className="text-center">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Heure</th>
                  <th>Montant (Ar)</th>
                  <th>Mode</th>
                  <th>Note</th>
                  <th>Enregistré par</th>
                </tr>
              </thead>

              <tbody>
                {sortedPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted">
                      <i className="bi bi-info-circle me-1"></i>
                      Aucun paiement enregistré pour cet apprenant.
                    </td>
                  </tr>
                ) : (
                  sortedPayments.map((p) => (
                    <tr key={p.id}>
                      <td>{formatDate(p.payment_date)}</td>
                      <td>{formatTime(p.payment_date)}</td>
                      <td className="fw-bold text-end">{formatCurrency(p.amount)}</td>
                      <td>{p.payment_method || '-'}</td>
                      <td>{p.payment_note || '-'}</td>
                      <td>{p.recorded_by_name || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            className="asako-btn asako-btn-secondary"
            onClick={handleClose}
            type="button"
          >
            Fermer
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PaymentHistoryModal;
