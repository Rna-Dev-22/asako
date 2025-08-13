import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Alert, OverlayTrigger, Tooltip } from "react-bootstrap";
import remunerationFixeService from "services/remunerationFixeService";
import cashRegisterService from "services/cashRegisterService";
import notifyService from "services/notifyService";
import { useProfil } from "contexts/ProfilContext.jsx";
import "../../../assets/css/projects/cashing/remunerationFixePaiementModal.scss";


const RemunerationFixePaiementModal = ({
  show,
  onClose,
  member,
  projectId,
  cashMovementTypeId,
  afterPaiement,
}) => {
  const { userInfo } = useProfil();
  const [caisses, setCaisses] = useState([]);
  const [selectedCaisseId, setSelectedCaisseId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingCaisses, setLoadingCaisses] = useState(false);
  const [error, setError] = useState("");

  // --- Les hooks TOUJOURS avant tout return conditionnel ---
  useEffect(() => {
    if (show && projectId) {
      setLoadingCaisses(true);
      setError("");
      cashRegisterService
        .getAllByProject(projectId)
        .then((res) => {
          // Ici on gère tous les cas d'API
          const caisses = Array.isArray(res.data)
            ? res.data
            : (res.data?.data || []);
          setCaisses(caisses);
          if (caisses.length === 1) setSelectedCaisseId(caisses[0].id);
          else setSelectedCaisseId(null);
        })
        .catch(() => {
          setError("Erreur lors du chargement des caisses.");
          setCaisses([]);
        })
        .finally(() => setLoadingCaisses(false));
    }
    if (!show) {
      setCaisses([]);
      setSelectedCaisseId(null);
      setError("");
    }
  }, [show, projectId]);

  // --- Les returns conditionnels APRÈS les hooks ---
  if (!show || !member) return null;

  const handlePaiement = async () => {
    if (!selectedCaisseId) {
      notifyService.error("Veuillez sélectionner une caisse !");
      return;
    }
    setLoading(true);
    try {
      await remunerationFixeService.payAndRegisterCashMovement(
        member,
        projectId,
        selectedCaisseId,
        cashMovementTypeId,
        userInfo?.id
      );
      notifyService.success("Paiement et mouvement de caisse enregistrés !");
      setLoading(false);
      onClose();
      if (afterPaiement) afterPaiement();
    } catch (err) {
      setLoading(false);
      notifyService.error(
        "Erreur paiement/mouvement caisse: " +
        (err?.response?.data?.error || err.message)
      );
    }
  };

  return (
    <Modal
  show={show}
  onHide={onClose}
  centered
  dialogClassName="custom-small-modal"
>
      <Modal.Header className="bg-purple text-white border-0">
        <Modal.Title className="text-white">Procéder au paiement</Modal.Title>
        {/* Suppression du bouton close */}
      </Modal.Header>
      <Modal.Body>
        {loadingCaisses ? (
          <div className="d-flex justify-content-center my-4">
            <Spinner animation="border" />
          </div>
        ) : error ? (
          <Alert variant="danger">{error}</Alert>
        ) : (
          <>
            <p>
              <strong>Nom : </strong>
              {member.user?.first_name} {member.user?.last_name}
            </p>
            <p>
              <strong>Profil : </strong>
              {member.user?.profil?.name ?? "-"}
            </p>
            <p>
              <strong>Rôles : </strong>
              {member.user?.roles?.map((r) => r.name).join(", ") || "-"}
            </p>
            <p>
              <strong>Salaire total à payer : </strong>
              {member.salaire_total?.toLocaleString() ?? 0} Ar
            </p>
            <p>
              <strong>Mois / Année : </strong>
              {member.month ?? "-"} / {member.year ?? "-"}
            </p>
            <div className="mb-3">
              <label>
                <strong>Choisissez la caisse :</strong>
              </label>
              <select
                className="form-control"
                value={selectedCaisseId || ""}
                onChange={e => setSelectedCaisseId(Number(e.target.value))}
                required
              >
                <option value="">-- Sélectionner une caisse --</option>
                {caisses.map(caisse => (
                  <option key={caisse.id} value={caisse.id}>
                    {caisse.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </Modal.Body>
      <Modal.Footer className="border-0">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Fermer
        </Button>

        <OverlayTrigger
          placement="top"
          overlay={
            (!selectedCaisseId && !loading && !loadingCaisses && !error) ? (
              <Tooltip id="tooltip-caisse">
                Veuillez sélectionner une caisse
              </Tooltip>
            ) : <></>
          }
        >
          <span className="d-inline-block">
            <Button
              variant="primary"
              className="btn"
              onClick={handlePaiement}
              disabled={!selectedCaisseId || loading || loadingCaisses || !!error}
              style={!selectedCaisseId ? { pointerEvents: "none" } : {}}
            >
              {loading ? "Paiement..." : "Confirmer le paiement"}
            </Button>
          </span>
        </OverlayTrigger>
      </Modal.Footer>
    </Modal>
  );
};

export default RemunerationFixePaiementModal;
