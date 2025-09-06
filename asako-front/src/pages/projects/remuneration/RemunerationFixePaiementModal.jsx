import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Alert, OverlayTrigger, Tooltip } from "react-bootstrap";
import remunerationFixeService from "services/remunerationFixeService";
import cashRegisterService from "services/cashRegisterService";
import notifyService from "services/notifyService";
import { useProfil } from "contexts/ProfilContext.jsx";
import cashMovementTypeService from "services/cashMovementTypeService";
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

  useEffect(() => {
    if (show && projectId) {
      setLoadingCaisses(true);
      setError("");
      cashRegisterService
        .getAllByProject(projectId)
        .then((res) => {
          const caisses = Array.isArray(res.data) ? res.data : (res.data?.data || []);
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

  if (!show || !member) return null;

const handlePaiement = async () => {
  if (!selectedCaisseId) {
    notifyService.error("Veuillez sélectionner une caisse !");
    return;
  }
  if (!userInfo?.id) {
    notifyService.error("Utilisateur non identifié (userInfo manquant).");
    return;
  }

  setLoading(true);
  try {    
    let resolvedTypeId = cashMovementTypeId;
    if (!resolvedTypeId) {      
      const typesResp = await cashMovementTypeService.getPaginatedCashMovementTypeByProject(projectId, 1);      
      const list = Array.isArray(typesResp)
        ? typesResp
        : (Array.isArray(typesResp?.data) ? typesResp.data : (typesResp?.data?.data || []));

      const salaireType = list.find(t =>
        /salaire/i.test(String(t?.name || t?.label || ""))
      );
      resolvedTypeId = salaireType?.id ?? list[0]?.id ?? null;
    }

    if (!resolvedTypeId) {
      notifyService.error("Type de mouvement introuvable pour ce projet.");
      setLoading(false);
      return;
    }

    await remunerationFixeService.payAndRegisterCashMovement(
      member,
      projectId,
      Number(selectedCaisseId),
      Number(resolvedTypeId),
      Number(userInfo.id)
    );
    notifyService.success("Paiement et mouvement de caisse enregistrés !");
    setLoading(false);
    if (typeof onClose === "function") onClose();
    if (typeof afterPaiement === "function") afterPaiement();
  } catch (err) {
    setLoading(false);
    notifyService.error(
      "Erreur paiement/mouvement caisse: " +
      (err?.response?.data?.error || err.message)
    );
  }
};

  return (
    <Modal show={show} onHide={onClose} centered dialogClassName="custom-small-modal">
      <Modal.Header className="bg-purple text-white border-0">
        <Modal.Title className="text-white">Procéder au paiement</Modal.Title>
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
              {member.salaire_total?.toLocaleString("fr-FR") ?? "0"} Ar
            </p>
            <p>
              <strong>Mois / Année : </strong>
              {member.month ?? "-"} / {member.year ?? "-"}
            </p>
            <div className="mb-3">
              <label><strong>Choisissez la caisse :</strong></label>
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
            (!selectedCaisseId && !loading && !loadingCaisses && !error)
              ? <Tooltip id="tooltip-caisse">Veuillez sélectionner une caisse</Tooltip>
              : <></>
          }
        >
          <span className="d-inline-block">
            <Button
              variant="primary"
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
