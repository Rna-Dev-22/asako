import React, { useEffect, useState } from 'react';
import { Modal, Spinner, Table } from 'react-bootstrap';
import teamService from 'services/teamService'; 
import { toast } from 'react-toastify'; 

const INITIAL_PAGE = 1;
const LINKED_FETCH_LIMIT = 100000;
const UI_GAP_PX = 8;

const TrainingPaymentModal = ({ show, onClose, trainingId, projectId, onDone }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]); 
  const [paymentAmount, setPaymentAmount] = useState('');
  const [rawStudentsList, setRawStudentsList] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadLinkedStudents = async () => {
        const numericTrainingId = Number(trainingId); 
        if (!show || !numericTrainingId || numericTrainingId === 0) return;
        setLoading(true);
        try {
        const resLinked = await teamService.getTrainingWithStudents(
          trainingId,
          INITIAL_PAGE,
          LINKED_FETCH_LIMIT,
          projectId
        );
        const linked = Array.isArray(resLinked?.students?.data) ? resLinked.students.data : [];
        if (mounted) {
          setRawStudentsList(linked);
        }
      } catch {
        if (mounted) {
          setRawStudentsList([]);
          toast.error('Échec du chargement des apprenants liés pour le paiement.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadLinkedStudents();
    return () => { mounted = false; };
  }, [show, trainingId, projectId]);

  useEffect(() => {
    if (show) {
      setSelectedStudents([]);
      setPaymentAmount('');
    }
  }, [show]);

  const toggleStudent = (student, checked) => {
    setSelectedStudents(prev => 
      checked ? [...new Set([...prev, student])] : prev.filter(s => s.id !== student.id)
    );
  };

  const submitPayment = async () => {
    const amount = parseFloat(paymentAmount);

    if (selectedStudents.length === 0 || !amount || isNaN(amount) || amount <= 0) {
      toast.warn('Veuillez sélectionner au moins un apprenant et entrer un montant valide.');
      return;
    }

    try {
      setSubmitting(true);

      await teamService.recordTrainingPayment(
          Number(trainingId),                  
          amount,                                
          selectedStudents.map(s => s.id),     
          Number(projectId)        
      );   

      toast.success('Paiement(s) enregistré(s) avec succès.');
      onDone && onDone();
      onClose();

    } catch (e) {
      console.error('Erreur de paiement:', e);
      toast.error('Échec de l’enregistrement du paiement.');
    } finally {
      setSubmitting(false);
    }
  };
  
  const totalStudents = rawStudentsList.length;

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      dialogClassName="asako__modal new-member__modal"
      size="lg"
    >
      <Modal.Header className="header">
        <div className="training-header-title">
          <strong>Enregistrer un paiement de formation</strong>
          <span className="formations-total ">
            <small className="text-white">
              {totalStudents} apprenant(s) lié(s)
            </small>
          </span>
        </div>
        <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: 'pointer' }} />
      </Modal.Header>

      <Modal.Body className="form">
        <div className="mb-3">
          <label htmlFor="paymentAmount" className="form-label">Montant du Paiement (Ar)</label>
          <input
            id="paymentAmount"
            type="number"
            className="form-control"
            placeholder="Entrez le montant"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.currentTarget.value)}
            required
            min="0.01"
            step="0.01"
          />
        </div>
        
        <h6 className="mb-2">Sélectionnez les apprenants concernés :</h6>

        <Table bordered striped className="training-list__table mb-2">
          <thead>
            <tr>
              <th>Nom & Prénom</th>
              <th>E-mail</th>
              <th>Statut Paiement</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="text-center py-3">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Chargement des apprenants...
                </td>
              </tr>
            ) : totalStudents === 0 ? (
              <tr>
                <td colSpan={3} className="text-center text-muted py-3">
                  Aucun apprenant lié à cette formation.
                </td>
              </tr>
            ) : (
              rawStudentsList.map(s => (
                <tr key={s.id}>
                  <td>
                    <label className="d-flex align-items-center" style={{ gap: UI_GAP_PX, margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={selectedStudents.some(sel => sel.id === s.id)}
                        onChange={(e) => toggleStudent(s, e.currentTarget.checked)}
                      />
                      <span>{s.last_name} {s.first_name}</span>
                    </label>
                  </td>
                  <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
                  <td>{s.payment_status || <span className="text-info">Inconnu</span>}</td> 
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </Modal.Body>

      <Modal.Footer className="bg-white border-0 d-flex justify-content-center">
        <button
          className="asako-btn asako-btn-primary w-50"
          onClick={submitPayment}
          disabled={loading || submitting || selectedStudents.length === 0 || !paymentAmount}
        >
          {submitting ? (
            <>
              Enregistrement en cours <Spinner size="sm" className="ms-2" />
            </>
          ) : (
            `Enregistrer le paiement (${selectedStudents.length} Apprenant(s))`
          )}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default TrainingPaymentModal;