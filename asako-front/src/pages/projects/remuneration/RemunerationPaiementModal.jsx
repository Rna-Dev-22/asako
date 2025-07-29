import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import { useProfil } from "contexts/ProfilContext.jsx";
import remunerationService from "services/remunerationService";
import cashMovementService from "services/cashMovementService";
import notifyService from "services/notifyService";

const RemunerationPaiementModal = ({
  show,
  onClose,
  user,
  selectedMonth,
  selectedYear,
  beneficeTotal,
  totalPointsMois,
  pourcentage = 80,
  caisses = [],
  selectedCaisseId,
  setSelectedCaisseId,
  typeSalaireId,
  projectId,
  afterPaiement,
}) => {
  const { userInfo } = useProfil();
  const [loading, setLoading] = useState(false);

  // selection autom de la caisse si une seule
  useEffect(() => {
    if (show && caisses.length === 1 && !selectedCaisseId) {
      setSelectedCaisseId(caisses[0].id);
    }
  }, [show, caisses, selectedCaisseId, setSelectedCaisseId]);

  const montantTotal = (beneficeTotal * pourcentage) / 100;
  const salaireNet =
    user?.total_points && totalPointsMois
      ? Math.round((user.total_points / totalPointsMois) * montantTotal)
      : 0;

  const handlePaiement = async () => {
    setLoading(true);
    try {
      // Enregistrement paiement (table rémunérations)
      await remunerationService.pay(user.user_id, selectedYear, selectedMonth);

      // Mouvement de caisse
      const cashMovementData = {
        member_id: userInfo?.id,
        cash_register_id: selectedCaisseId,
        cash_movement_type_id: typeSalaireId,
        product: `Paiement salaire ${user.first_name} ${user.last_name} - ${selectedMonth}/${selectedYear}`,
        supplier_id: null,
        quantity: 1,
        unit_price: salaireNet,
        total_outflow: salaireNet,
        total_inflow: 0,
        movement_date: new Date().toISOString().slice(0, 10),
      };

      await cashMovementService.create(projectId, cashMovementData);

      notifyService.success("Paiement et mouvement de caisse enregistrés !");
      setLoading(false);
      onClose();
      if (afterPaiement) afterPaiement(user.user_id, salaireNet);
    } catch (err) {
      notifyService.error(
        "Erreur paiement/mouvement caisse: " +
        (err?.response?.data?.error || err.message)
      );
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered size="md">
      <Modal.Header>
        <Modal.Title>
          Calcul du paiement - {user?.first_name} {user?.last_name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>
          <strong>Mois :</strong> {selectedMonth}/{selectedYear}
        </p>
        <p>
          <strong>Points du mois :</strong> {user?.total_points}
        </p>
        <p>
          <strong>Total des points du mois :</strong> {totalPointsMois}
        </p>
        <p>
          <strong>Bénéfice du mois :</strong> {beneficeTotal?.toLocaleString()} Ar
        </p>
        <p>
          <strong>Pourcentage réparti :</strong> {pourcentage}%
        </p>
        <hr />
        <p>
          <strong>Salaire net à payer :</strong> {salaireNet.toLocaleString()} Ar
        </p>
        {/* Choix caisse */}
        {caisses && caisses.length > 1 && (
          <div className="mb-3">
            <label>
              <strong>Choisissez la caisse :</strong>
            </label>
            <select
              className="form-control"
              value={selectedCaisseId || ""}
              onChange={(e) => setSelectedCaisseId(Number(e.target.value))}
              required
            >
              <option value="">-- Sélectionner une caisse --</option>
              {caisses.map((caisse) => (
                <option key={caisse.id} value={caisse.id}>
                  {caisse.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {caisses && caisses.length === 1 && (
          <div className="mb-3">
            <strong>Caisse :</strong> {caisses[0].name}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Fermer
        </Button>
        <Button
          variant="success"
          onClick={handlePaiement}
          disabled={!selectedCaisseId || loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Paiement...
            </>
          ) : (
            "Confirmer le paiement"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RemunerationPaiementModal;
