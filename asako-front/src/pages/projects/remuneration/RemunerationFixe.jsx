import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import remunerationFixeService from "services/remunerationFixeService";
import notifyService from "services/notifyService";
import cashRegisterService from "services/cashRegisterService";
import { Table, Spinner, Alert, Badge, Modal, Button } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination.jsx";
import RemunerationFixePaiementModal from "./RemunerationFixePaiementModal";
import { useProfil } from "contexts/ProfilContext.jsx";
import teamService from "services/teamService";
import "../../../assets/css/projects/cashing/remunerationFixe.scss";

const RemunerationFixe = () => {
  const { projectId } = useParams();

  const [data, setData] = useState([]);
  const [editRows, setEditRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmPayment, setConfirmPayment] = useState({
    show: false,
    id: null,
    currentStatus: null,
  });

  const [projectName, setProjectName] = useState("");

  // --- NOUVEAUX ETATS pour la modale paiement ---
  const [selectedMember, setSelectedMember] = useState(null);
  const [showPaiementModal, setShowPaiementModal] = useState(false);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // --- Filtres ---
  const [filters, setFilters] = useState({
    search: "",
    profil: "",
    role: "",
    year: String(currentYear),
    month: String(currentMonth),
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const perPage = 10;

  // ↓↓↓ ETATS & LOGIQUE D'AUTORISATION ↓↓↓
  const { isAdminOrManagerOrCaissier, userInfo } = useProfil();
  const [canPay, setCanPay] = useState(false);
  const [permLoading, setPermLoading] = useState(true);

  // -- CHARGEMENT PAGINÉ AVEC FILTRES --
  const loadData = (page = 1, localFilters = filters) => {
    if (projectId) {
      setLoading(true);
      remunerationFixeService
        .getByProjectPaginated(projectId, page, perPage, localFilters)
        .then((res) => {
          setData(res.data.data);
          setPagination({
            current_page: res.data.current_page,
            last_page: res.data.last_page,
            per_page: res.data.per_page,
            total: res.data.total,
          });
          setCurrentPage(res.data.current_page);
          setLoading(false);
        })
        .catch(() => {
          setError("Erreur lors du chargement des rémunérations.");
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    if (!projectId) return;
    remunerationFixeService
      .getProjectDetails(projectId)
      .then((res) => {
        const d = res?.data;
        const name =
          d?.name ??
          d?.project?.name ??
          d?.data?.name ??
          d?.data?.project?.name ??
          "";
        setProjectName(name);
      })
      .catch(() => setProjectName(""));
  }, [projectId]);

  useEffect(() => {
    loadData(currentPage);
    // eslint-disable-next-line
  }, [projectId, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
    loadData(1);
    // eslint-disable-next-line
  }, [filters]);

  // --- AUTORISATIONS (Admin || Manager || Caissier) ---
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!projectId) return;
      setPermLoading(true);
      try {
        const allowed = await isAdminOrManagerOrCaissier(projectId);
        if (!alive) return;
        setCanPay(!!allowed);
      } catch {
        if (alive) setCanPay(false);
      } finally {
        if (alive) setPermLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [projectId, isAdminOrManagerOrCaissier, userInfo?.id]);

  // [NON-NEG] utilitaires
  const toNonNegativeNumber = (val) => {
    const n = parseFloat(val);
    if (Number.isNaN(n)) return 0;
    return Math.max(0, n);
  };

  // --- OUVERTURE MODALES PAIEMENT/ANNULATION AVEC PROTECTION ---
  const handleClickPayment = (id, currentStatus) => {
    if (!canPay) {
      notifyService.warning("Vous n'avez pas les droits pour effectuer ce paiement.");
      return;
    }
    if (!currentStatus) {
      const member = data.find((item) => item.id === id);
      setSelectedMember(member);
      setShowPaiementModal(true);
    } else {
      setConfirmPayment({ show: true, id, currentStatus });
    }
  };

  const confirmToggleStatus = async () => {
    if (!canPay) {
      notifyService.warning("Action non autorisée.");
      return;
    }
    const { id, currentStatus } = confirmPayment;
    if (id == null) return;

    setConfirmPayment({ show: false, id: null, currentStatus: null });

    try {
      const row = data.find((x) => x.id === id);

      if (currentStatus) {
        await remunerationFixeService.cancelPayment(row, projectId);
        setData((prev) =>
          prev.map((itm) =>
            itm.id === id ? { ...itm, status: 0, cash_movement_id: null } : itm
          )
        );
        notifyService.success(<span><strong>Paiement annulé et mouvement supprimé.</strong></span>);
      } else {
        await remunerationFixeService.updateStatus(id, 1);
        setData((prev) =>
          prev.map((itm) => (itm.id === id ? { ...itm, status: 1 } : itm))
        );
        notifyService.success(<span><strong>Paiement validé</strong>.</span>);
      }
    } catch (e) {
      notifyService.error(<span><strong>Erreur</strong> lors de la mise à jour.</span>);
    }
  };

  // Modification locale et MAJ seulement la ligne concernée
  const handleValidate = (id, type) => {
    if (!canPay) { // [PERM] double-sécurité front
      notifyService.warning("Vous n'avez pas les droits pour modifier les montants.");
      return;
    }

    const edited = editRows[id] || {};
    const item = data.find((el) => el.id === id);

    // [NON-NEG] clamp >= 0
    const safeParse = (val) => toNonNegativeNumber(val);

    const prime =
      type === "prime" ? safeParse(edited.prime) : safeParse(item.prime);
    const penalite =
      type === "penalite" ? safeParse(edited.penalite) : safeParse(item.penalite);

    remunerationFixeService
      .updateAmounts(id, { prime, penalite })
      .then((res) => {
        setData((prev) =>
          prev.map((itm) => (itm.id === id ? { ...itm, ...res.data } : itm))
        );
        setEditRows((prev) => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        notifyService.success("Montant mis à jour avec succès");
      })
      .catch(() => {
        notifyService.error("Erreur lors de la mise à jour des montants");
      });
  };

  // Options statiques
  const profilsOptions = [
    { value: "", label: "Tous les profils" },
    { value: "Administrateur", label: "Administrateur" },
    { value: "Utilisateur", label: "Utilisateur" },
  ];
  const rolesOptions = [
    { value: "", label: "Tous les roles" },
    { value: "Manager", label: "Manager" },
    { value: "Caissier", label: "Caissier" },
    { value: "Secrétaire", label: "Secrétaire" },
  ];

  const isAnyFilterActive = () => {
    return (
      filters.search !== "" ||
      filters.profil !== "" ||
      filters.role !== "" ||
      filters.year !== String(currentYear) ||
      filters.month !== String(currentMonth)
    );
  };
  const isDateFilterChanged = () => {
    return (
      filters.year !== String(currentYear) ||
      filters.month !== String(currentMonth)
    );
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="mb-3">
          {projectName && (
            <h4>
              <span>{projectName}</span> a opté la
              rémunération <span className="bold">fixe</span>
            </h4>
          )}
        </div>

        {/* Card principale */}
        <div className="card shadow rounded-4 border-0 mb-4">
          <div className="card-body p-4">
            <h3 className="mb-4">Filtres</h3>

            {/* Card des filtres */}
            <div className="card mb-4 p-3 cardFilter">
              <div className="card-body p-2">
                <div className="row align-items-end">
                  {/* Recherche nom */}
                  <div className="col-md-3">
                    <div className="form-group mb-0">
                      <label className="form-label">Recherche nom :</label>
                      <input
                        type="text"
                        className="form-control"
                        value={filters.search}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFilters((f) => ({ ...f, search: val }));
                        }}
                        placeholder="Nom, prénom..."
                      />
                    </div>
                  </div>

                  {/* Rôle */}
                  <div className="col-md-3">
                    <div className="form-group mb-0">
                      <label className="form-label">Rôle</label>
                      <select
                        className="form-control"
                        value={filters.role}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFilters((f) => ({ ...f, role: val }));
                        }}
                      >
                        {rolesOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Profil */}
                  <div className="col-md-3">
                    <div className="form-group mb-0">
                      <label className="form-label">Profil</label>
                      <select
                        className="form-control"
                        value={filters.profil}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFilters((f) => ({ ...f, profil: val }));
                        }}
                      >
                        {profilsOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Bouton reset */}
                  <div className="col-md-3">
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setFilters({
                          search: "",
                          profil: "",
                          role: "",
                          year: String(currentYear),
                          month: String(currentMonth),
                        })
                      }
                      className="w-100 h-47 btnDeleteFilter"
                      disabled={!isAnyFilterActive()}
                    >
                      Effacer les filtres
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card de la liste des rémunérations */}
        <div className="card shadow rounded-4 border-0">
          <div className="card-body p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-end mb-3">
              <h3 className="mb-3 mb-sm-0 titreTableau">Tableau des rémunérations</h3>

              {/* Filtres période */}
              <div className="remuneration-filters">
                {/* Année */}
                <div className="filter-group">
                  <label className="form-label">Année</label>
                  <select
                    className="form-control form-control-sm"
                    value={filters.year}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFilters((f) => ({ ...f, year: val }));
                    }}
                  >
                    <option value="">Toutes</option>
                    {[
                      new Date().getFullYear() - 2,
                      new Date().getFullYear() - 1,
                      new Date().getFullYear(),
                      new Date().getFullYear() + 1,
                    ].map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mois */}
                <div className="filter-group">
                  <label className="form-label">Mois</label>
                  <select
                    className="form-control form-control-sm"
                    value={filters.month}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFilters((f) => ({ ...f, month: val }));
                    }}
                  >
                    <option value="">Tous</option>
                    <option value="1">Janvier</option>
                    <option value="2">Février</option>
                    <option value="3">Mars</option>
                    <option value="4">Avril</option>
                    <option value="5">Mai</option>
                    <option value="6">Juin</option>
                    <option value="7">Juillet</option>
                    <option value="8">Août</option>
                    <option value="9">Septembre</option>
                    <option value="10">Octobre</option>
                    <option value="11">Novembre</option>
                    <option value="12">Décembre</option>
                  </select>
                </div>

                {/* Bouton Reset */}
                <Button
                  variant="secondary"
                  size="sm"
                  className="reset-btn"
                  onClick={() => {
                    const now = new Date();
                    setFilters((f) => ({
                      ...f,
                      year: String(now.getFullYear()),
                      month: String(now.getMonth() + 1),
                    }));
                  }}
                  disabled={!isDateFilterChanged()}
                >
                  Réinitialiser
                </Button>
              </div>
            </div>

            {/* Tableau */}
            {loading ? (
              <div className="d-flex justify-content-center py-5">
                <Spinner animation="border" variant="primary" />
              </div>
            ) : error ? (
              <Alert variant="danger">{error}</Alert>
            ) : (
              <>
                <div className="table-responsive">
                  <Table striped bordered hover>
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Profil</th>
                        <th>Rôles</th>
                        <th>Salaire Mensuel (Ar)</th>
                        <th>Primes (Ar)</th>
                        <th>Pénalité (Ar)</th>
                        <th>Salaire Total (Ar)</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-4">
                            Aucune donnée disponible
                          </td>
                        </tr>
                      ) : (
                        data.map((item) => {
                          const edited = editRows[item.id] || {};
                          const primeValue =
                            edited.prime !== undefined
                              ? edited.prime
                              : item.prime !== undefined && item.prime !== null
                              ? item.prime.toString()
                              : "";
                          const penaliteValue =
                            edited.penalite !== undefined
                              ? edited.penalite
                              : item.penalite !== undefined &&
                                item.penalite !== null
                              ? item.penalite.toString()
                              : "";

                          const showPrimeBtn =
                            edited.prime !== undefined &&
                            edited.prime !==
                              (item.prime !== undefined &&
                              item.prime !== null
                                ? item.prime.toString()
                                : "");

                          const showPenaliteBtn =
                            edited.penalite !== undefined &&
                            edited.penalite !==
                              (item.penalite !== undefined &&
                              item.penalite !== null
                                ? item.penalite.toString()
                                : "");

                          return (
                            <tr key={item.id}>
                              <td>
                                {item.user?.first_name} {item.user?.last_name}
                              </td>
                              <td>{item.user?.profil?.name ?? "-"}</td>
                              <td>
                                {item.user?.roles
                                  ?.map((role) => role.name)
                                  .join(", ") || "-"}
                              </td>
                              <td className="salaire">{item.salaire?.toLocaleString() ?? 0}</td>

                              {/* Prime */}
                              <td className="column">
                                <div className="d-flex align-items-center gap-2">
                                  <input
                                    type="number"
                                    className="form-control PrimePenaliteInput"                                    
                                    value={primeValue}
                                    min={0} 
                                    step="500"
                                    inputMode="decimal"
                                    onKeyDown={(e) => {
                                      if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
                                    }}
                                    onChange={(e) => {                                      
                                      const val = e.target.value;
                                      const clamped = toNonNegativeNumber(val);
                                      setEditRows((prev) => ({
                                        ...prev,
                                        [item.id]: {
                                          ...prev[item.id],
                                          prime: clamped.toString(),
                                        },
                                      }));
                                    }}
                                    disabled={!canPay}
                                  />
                                  {showPrimeBtn && canPay && ( 
                                    <div  className="primeButton">
                                      <button
                                        className="btn btn-sm btn-success rounded-circle d-flex align-items-center justify-content-center p-0 buttonValidate"                                        
                                        onClick={() => handleValidate(item.id, "prime")}
                                        title="Valider prime"
                                      >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                                          <path d="M6 12l4 4L18 6" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Pénalité */}
                              <td className="column">
                                <div className="d-flex align-items-center" >
                                  <input
                                    type="number"
                                    className="form-control PrimePenaliteInput"                                    
                                    value={penaliteValue}
                                    min={0}
                                    step="500"
                                    inputMode="decimal"
                                    onKeyDown={(e) => { 
                                      if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
                                    }}
                                    onChange={(e) => {                                      
                                      const val = e.target.value;
                                      const clamped = toNonNegativeNumber(val);
                                      setEditRows((prev) => ({
                                        ...prev,
                                        [item.id]: {
                                          ...prev[item.id],
                                          penalite: clamped.toString(),
                                        },
                                      }));
                                    }}
                                    disabled={!canPay}
                                  />
                                  {showPenaliteBtn && canPay && (
                                  <div className="penaliteBoutton">
                                    <button
                                      className="btn btn-sm btn-success rounded-circle d-flex align-items-center justify-content-center p-0 buttonValidate"                                       
                                      onClick={() => handleValidate(item.id, "penalite")}
                                      title="Valider pénalité"
                                    >
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                                          <path d="M6 12l4 4L18 6" />
                                        </svg>
                                    </button>
                                    </div>
                                  )}
                                </div>
                              </td>

                              <td className="salaire">
                                {item.salaire_total?.toLocaleString() ?? 0}
                              </td>

                              {/* Statut */}
                              <td className="text-center">
                                <Badge
                                  pill
                                  bg={item.status ? "success" : "danger"}
                                  className={`fs-8 fw-semibold px-2 py-1 text-dark text-center same-width-badge ${
                                    !permLoading && canPay
                                      ? "cursor-pointer"
                                      : "cursor-not-allowed disabled"
                                  }`}
                                  onClick={
                                    !permLoading && canPay
                                      ? () => handleClickPayment(item.id, item.status)
                                      : undefined
                                  }
                                  tabIndex={!permLoading && canPay ? 0 : -1}
                                  aria-disabled={!canPay}
                                >
                                  {item.status ? "Payé" : "Non payé"}
                                </Badge>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </Table>
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                  <div className="mt-4">
                    <AsakoPagination
                      page={currentPage}
                      setPage={setCurrentPage}
                      pagination={pagination}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modale confirmation pour annulation/validation (ancienne) */}
      {(() => {
        const targetMember = confirmPayment.id
          ? data.find((x) => x.id === confirmPayment.id)
          : null;

        const fullName = `${targetMember?.user?.first_name ?? ""} ${targetMember?.user?.last_name ?? ""}`.trim() || "Membre";

        const titre = confirmPayment.currentStatus
          ? `Annuler le paiement de ${fullName}`
          : `Valider le paiement de ${fullName}`;

        const texte = confirmPayment.currentStatus
          ? `Voulez-vous vraiment annuler le paiement de ${fullName} ?`
          : `Voulez-vous vraiment valider le paiement de ${fullName} ?`;

        return (
          <Modal
            show={confirmPayment.show}
            onHide={() => setConfirmPayment({ show: false, id: null, currentStatus: null })}
            centered
          >
            <Modal.Header className="annulationHeader text-white border-0">
              <Modal.Title className="text-white">{titre}</Modal.Title>
            </Modal.Header>
            <Modal.Body>{texte}</Modal.Body>
            <Modal.Footer>
              <Button
                variant="secondary"
                onClick={() => setConfirmPayment({ show: false, id: null, currentStatus: null })}
              >
                Annuler
              </Button>
              <Button
                variant={confirmPayment.currentStatus ? "danger" : "success"}
                onClick={confirmToggleStatus}
                disabled={!canPay}
              >
                Confirmer
              </Button>
            </Modal.Footer>
          </Modal>
        );
      })()}

      {/* Nouvelle modale de paiement */}
      <RemunerationFixePaiementModal
        show={showPaiementModal}
        onClose={() => setShowPaiementModal(false)}
        member={selectedMember}
        projectId={projectId}
        caisseId={1}
        cashMovementTypeId={1}
        afterPaiement={() => loadData(currentPage)}
      />
    </div>
  );
};

export default RemunerationFixe;
